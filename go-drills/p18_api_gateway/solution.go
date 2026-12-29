package p18

import (
	"net/http"
	"net/http/httputil"
	"net/url"
	"sync/atomic"
	"time"
)

type Gateway struct {
	proxy      *httputil.ReverseProxy
	sem        chan struct{}
	ShedCount  atomic.Int64
	ProxyCount atomic.Int64
}

func NewGateway(target *url.URL, maxInFlight int) *Gateway {
	gw := &Gateway{sem: make(chan struct{}, maxInFlight)}
	tr := &http.Transport{
		MaxIdleConns:        100,
		MaxIdleConnsPerHost: 32,
		IdleConnTimeout:     90 * time.Second,
	}
	rp := &httputil.ReverseProxy{
		Rewrite: func(pr *httputil.ProxyRequest) {
			pr.SetURL(target)
			pr.SetXForwarded()
		},
		Transport: tr,
		ErrorHandler: func(w http.ResponseWriter, r *http.Request, err error) {
			http.Error(w, "upstream error", http.StatusBadGateway)
		},
	}
	gw.proxy = rp
	return gw
}

func (g *Gateway) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	select {
	case g.sem <- struct{}{}:
		defer func() { <-g.sem }()
		g.ProxyCount.Add(1)
		g.proxy.ServeHTTP(w, r)
	default:
		g.ShedCount.Add(1)
		w.Header().Set("Retry-After", "1")
		http.Error(w, "overloaded", http.StatusServiceUnavailable)
	}
}
