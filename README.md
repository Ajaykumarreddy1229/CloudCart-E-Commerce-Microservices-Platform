# CloudCart-E-Commerce-Microservices-Platform

# CloudCart – E-Commerce Microservices Platform

CloudCart is a Kubernetes-based e-commerce reference project described in the supplied project notes. It contains a React storefront, an API Gateway, 10 Node.js services, MySQL, Redis, NGINX Ingress, Prometheus and Grafana.

> **Implementation note:** The supplied notes describe the architecture and deployment steps, but refer to a `create-cloudcart.sh` generator whose contents were not included. The application source files below are therefore a clean starter implementation matching the documented architecture—not a recovery of the missing original source. Review and test it in a non-production environment before use.

## Architecture

https://github.com/Ajaykumarreddy1229/CloudCart-E-Commerce-Microservices-Platform/blob/main/architecture-new.png
## Services

| Component | Responsibility |
|---|---|
| API Gateway | Routes `/api/*` to internal services |
| Auth Service | Registration and login (demo implementation) |
| User Service | User profiles |
| Product Service | Product catalog and product creation |
| Inventory Service | Stock lookup and adjustment |
| Cart Service | Redis-backed cart |
| Order Service | Order creation/orchestration starter |
| Payment Service | Mock payment success/failure |
| Shipping Service | Shipment/tracking starter |
| Notification Service | Notification records |
| Review Service | Product reviews |
| MySQL | Persistent relational data |
| Redis | Cart/cache data |



## Prerequisites

- AWS account and a working kOps Kubernetes cluster
- `kubectl`, `kops`, Helm, Docker and Git
- Docker Hub account (or another image registry)
- A cluster with sufficient CPU and memory; the supplied notes recommend larger kOps master and worker instances (Flex/large class, about 50 GB disk)
- An AWS EBS CSI-capable storage setup/default StorageClass for MySQL persistence

Check the cluster:

```bash
kubectl get nodes
kubectl get pods -A
kubectl cluster-info
```

## 1. Configure image publishing

```bash
docker login
export DOCKER_USER=<your-dockerhub-username>
export IMAGE_TAG=v1
```

Build and push the frontend and all services:

```bash
chmod +x scripts/*.sh
./scripts/build-push.sh
```

The script builds 12 images: API Gateway, 10 backend services and frontend.

## 2. Configure Kubernetes secrets

Edit `k8s/secret.yaml` and replace all example values. Do not commit real passwords or signing keys to a public repository. For a real deployment, create the Secret out-of-band (for example with External Secrets or your CI/CD secret store).

Replace the image placeholder in the manifests:

```bash
sed -i "s|DOCKER_USER_PLACEHOLDER|$DOCKER_USER|g" k8s/backend.yaml k8s/frontend.yaml
```

## 3. Install NGINX Ingress

```bash
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm repo update
helm upgrade --install ingress-nginx ingress-nginx/ingress-nginx \
  --namespace ingress-nginx --create-namespace
kubectl get pods,svc -n ingress-nginx
```

## 4. Install Prometheus and Grafana

```bash
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm upgrade --install kube-prometheus-stack \
  prometheus-community/kube-prometheus-stack \
  --namespace monitoring --create-namespace \
  --values values-monitoring.yaml
```

## 5. Deploy CloudCart

```bash
./scripts/deploy.sh
kubectl get pods,svc,ingress -n ecommerce
```

Get the Ingress LoadBalancer address:

```bash
kubectl get svc -n ingress-nginx
kubectl get ingress -n ecommerce
```

Open the external address shown by the ingress controller. The Ingress routes `/api` to the gateway and all other paths to the frontend.

## 6. Verify and exercise APIs

Set the application URL:

```bash
export APP_URL=http://<INGRESS-LOADBALANCER-DNS>
curl "$APP_URL/api/products"
```

Example registration and login:

```bash
curl -X POST "$APP_URL/api/auth/register" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Demo User","email":"demo@example.com","password":"change-me"}'

curl -X POST "$APP_URL/api/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@example.com","password":"change-me"}'
```

Other useful endpoints:

```text
GET  /api/users
GET  /api/products
POST /api/products
GET  /api/inventory/1
GET  /api/cart/1
POST /api/cart/add
POST /api/orders
GET  /api/notifications
GET  /api/reviews/product/1
```

The payment service is intentionally a mock: card number `0000` simulates failure; other values simulate success. Do not use real card data.

## 7. Monitoring

The backend services expose `/metrics`. The ServiceMonitor selects services labelled `cloudcart-monitor: "true"`.

```bash
kubectl get servicemonitor,prometheusrule -n ecommerce
kubectl get svc -n ecommerce --show-labels
```

Port-forward Grafana:

```bash
kubectl port-forward -n monitoring svc/kube-prometheus-stack-grafana 3000:80
```

Open `http://localhost:3000`. Retrieve the generated Grafana admin password instead of assuming a default:

```bash
kubectl get secret -n monitoring kube-prometheus-stack-grafana \
  -o jsonpath='{.data.admin-password}' | base64 -d; echo
```

Port-forward Prometheus:

```bash
kubectl port-forward -n monitoring svc/kube-prometheus-stack-prometheus 9090:9090
```

Example PromQL:

```promql
up{namespace="ecommerce"}
sum(rate(api_gateway_http_requests_total[2m]))
sum(rate(product_service_http_requests_total[2m]))
increase(order_service_orders_created_total[10m])
increase(payment_service_failed_total[5m])
```

Generate a little traffic:

```bash
for i in $(seq 1 50); do curl -s "$APP_URL/api/products" >/dev/null; done
```

## 8. Useful Kubernetes commands

```bash
kubectl get pods -n ecommerce -o wide
kubectl logs -n ecommerce deploy/api-gateway
kubectl describe pod <pod-name> -n ecommerce
kubectl rollout restart deployment/product-service -n ecommerce
kubectl rollout status deployment/product-service -n ecommerce
kubectl scale deployment product-service -n ecommerce --replicas=3
kubectl get hpa -n ecommerce
```

## 9. Cleanup

```bash
kubectl delete namespace ecommerce
helm uninstall ingress-nginx -n ingress-nginx
helm uninstall kube-prometheus-stack -n monitoring
```

Review PVCs and cloud load balancers before deleting cluster resources; persistent disks and load balancers may incur charges.

## Important limitations

- This is a starter/demo implementation, not a production-certified commerce system.
- Auth is intentionally simplified and must be replaced with proper password hashing, token validation, authorization and rate limiting.
- Payment is mocked; no real payment gateway is integrated.
- The Order Service demonstrates a basic flow and should be expanded with durable orchestration, idempotency, retries and compensating actions.
- Add TLS, network policies, resource sizing, backups, database migrations, CI security scanning and secret management before production use.
- The supplied notes contain a demo database password and Grafana example credentials. This generated repository uses placeholders instead; keep real credentials out of Git.

## Resume summary

Built a Kubernetes-based e-commerce microservices platform using React, Node.js, Docker, MySQL, Redis, NGINX Ingress, Prometheus and Grafana. Implemented an API Gateway and independently deployable services for authentication, users, products, inventory, cart, orders, payments, shipping, notifications and reviews. Deployed MySQL with persistent storage, Redis for cart/cache data, and Kubernetes health probes, resource controls, autoscaling and monitoring.

