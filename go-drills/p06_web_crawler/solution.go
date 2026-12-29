package p06

import (
	"context"
	"sync"
)

type Fetcher func(ctx context.Context, url string) ([]string, error)

func Crawl(ctx context.Context, seeds []string, workers, maxDepth int, fetch Fetcher) ([]string, error) {
	type task struct {
		url   string
		depth int
	}
	type page struct {
		depth int
		links []string
	}

	jobs := make(chan task)
	found := make(chan page)

	var wg sync.WaitGroup
	wg.Add(workers)
	for range workers {
		go func() {
			defer wg.Done()
			for {
				select {
				case <-ctx.Done():
					return
				case t, ok := <-jobs:
					if !ok {
						return
					}
					links, err := fetch(ctx, t.url)
					if err != nil || t.depth >= maxDepth {
						links = nil
					}
					select {
					case found <- page{depth: t.depth, links: links}:
					case <-ctx.Done():
						return
					}
				}
			}
		}()
	}

	seen := make(map[string]bool, len(seeds))
	var pending []task
	var visited []string
	for _, s := range seeds {
		if !seen[s] {
			seen[s] = true
			visited = append(visited, s)
			pending = append(pending, task{url: s, depth: 0})
		}
	}

	inflight := 0
	for len(pending) > 0 || inflight > 0 {
		var sendCh chan task
		var next task
		if len(pending) > 0 {
			sendCh = jobs
			next = pending[0]
		}
		select {
		case <-ctx.Done():
			close(jobs)
			wg.Wait()
			return visited, ctx.Err()
		case sendCh <- next:
			pending = pending[1:]
			inflight++
		case pg := <-found:
			inflight--
			for _, link := range pg.links {
				if seen[link] {
					continue
				}
				seen[link] = true
				visited = append(visited, link)
				pending = append(pending, task{url: link, depth: pg.depth + 1})
			}
		}
	}
	close(jobs)
	wg.Wait()
	return visited, nil
}
