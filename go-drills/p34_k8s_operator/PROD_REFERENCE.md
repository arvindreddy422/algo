# Production `controller-runtime` + `envtest` Operator Wiring

```go
// 1. SetupWithManager with GenerationChangedPredicate (prevents status-update reconcile loops):
func (r *WebAppReconciler) SetupWithManager(mgr ctrl.Manager) error {
    return ctrl.NewControllerManagedBy(mgr).
        For(&webappv1.WebApp{}, builder.WithPredicates(predicate.GenerationChangedPredicate{})).
        Owns(&appsv1.Deployment{}).
        Complete(r)
}

// 2. Finalizer + Status subresource patch inside Reconcile(ctx, req):
if !obj.DeletionTimestamp.IsZero() {
    if controllerutil.ContainsFinalizer(&obj, finalizerName) {
        if err := r.cleanupExternal(ctx, &obj); err != nil {
            return ctrl.Result{}, err
        }
        controllerutil.RemoveFinalizer(&obj, finalizerName)
        return ctrl.Result{}, r.Update(ctx, &obj)
    }
    return ctrl.Result{}, nil
}

meta.SetStatusCondition(&obj.Status.Conditions, metav1.Condition{
    Type: "Ready", Status: metav1.ConditionTrue, Reason: "Reconciled",
    ObservedGeneration: obj.Generation,
})
obj.Status.ObservedGeneration = obj.Generation
if err := r.Status().Update(ctx, &obj); err != nil {
    return ctrl.Result{}, err // conflicts requeue automatically
}
```
