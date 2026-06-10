Kubernetes (minikube) deployment
-------------------------------

These manifests deploy the backend and the Vite frontend into a `nasa-thing` namespace.

Build images in Minikube's Docker daemon and apply manifests:

```bash
# 1. Start minikube (if not running)
minikube start

# 2. Point your shell to minikube's Docker daemon so images are available to the cluster
eval "$(minikube -p minikube docker-env)"

# 3. Build backend and frontend images into minikube's Docker
docker build -t nasa-thing-backend:latest .
docker build -t nasa-thing-frontend:latest ./frontend

# 4. Create namespace and apply manifests
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml

# 5. Check status
kubectl get pods -n nasa-thing
kubectl get svc -n nasa-thing

# 6. Open the frontend in your browser (minikube will proxy to the NodePort)
minikube service frontend-svc -n nasa-thing --url
```

Notes
- The images are built directly into minikube's Docker daemon for convenience. If you push to a registry, change the image names accordingly and ensure the cluster can pull them.
- NodePorts chosen: backend=30080, frontend=30081. Adjust as needed.
- For production or more advanced routing, add an Ingress resource and enable the minikube ingress addon.
