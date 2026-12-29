package p34

import (
	"slices"
	"sync"
)

type Condition struct {
	Type   string
	Status string // "True" | "False"
	Reason string
}

type WebAppCRD struct {
	Name       string
	Generation int64
	SpecImage  string
	Deleting   bool
	Finalizers []string

	// Status subresource
	ObservedGeneration int64
	Conditions         []Condition
	DeployedImage      string
}

type Operator struct {
	mu               sync.Mutex
	objs             map[string]*WebAppCRD
	ReconcileCount   int
	ExternalCleanups int
}

func NewOperator() *Operator {
	return &Operator{objs: make(map[string]*WebAppCRD)}
}

func (o *Operator) ApplySpec(name, image string) {
	o.mu.Lock()
	defer o.mu.Unlock()
	obj, ok := o.objs[name]
	if !ok {
		o.objs[name] = &WebAppCRD{Name: name, Generation: 1, SpecImage: image}
		return
	}
	if obj.SpecImage != image {
		obj.SpecImage = image
		obj.Generation++ // spec changes increment Generation; status updates do NOT!
	}
}

func (o *Operator) MarkDeleting(name string) {
	o.mu.Lock()
	defer o.mu.Unlock()
	if obj := o.objs[name]; obj != nil {
		obj.Deleting = true
	}
}

func (o *Operator) Get(name string) (*WebAppCRD, bool) {
	o.mu.Lock()
	defer o.mu.Unlock()
	obj, ok := o.objs[name]
	if !ok {
		return nil, false
	}
	cp := *obj
	return &cp, true
}

// Reconcile models controller-runtime with GenerationChangedPredicate + Finalizer + Status subresource.
func (o *Operator) Reconcile(name string) {
	o.mu.Lock()
	defer o.mu.Unlock()
	obj, ok := o.objs[name]
	if !ok {
		return
	}
	o.ReconcileCount++
	const fin = "webapp.example.com/finalizer"

	if obj.Deleting {
		if slices.Contains(obj.Finalizers, fin) {
			o.ExternalCleanups++
			obj.Finalizers = slices.DeleteFunc(obj.Finalizers, func(s string) bool { return s == fin })
		}
		if len(obj.Finalizers) == 0 {
			delete(o.objs, name)
		}
		return
	}

	if !slices.Contains(obj.Finalizers, fin) {
		obj.Finalizers = append(obj.Finalizers, fin)
	}

	// Converge only when Generation > ObservedGeneration
	if obj.ObservedGeneration == obj.Generation && obj.DeployedImage == obj.SpecImage {
		return
	}
	obj.DeployedImage = obj.SpecImage
	obj.ObservedGeneration = obj.Generation
	obj.Conditions = []Condition{{Type: "Ready", Status: "True", Reason: "Converged"}}
}
