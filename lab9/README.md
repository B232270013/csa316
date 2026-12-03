# Лаборатори 9 — Minikube Deployment ба Self-Healing

[Deployment](deployment.yaml): social-event:1.0 image, 3 replica, readiness/liveness /health probe, resource request/limit, non-root container. [Service](service.yaml): NodePort 30080, service/container port 3000. ImagePullPolicy Never тул Minikube-д өөрийн image-ийг load хийнэ.

## Бодит баталгаажуулах дараалал

[verify.sh](verify.sh) нь GitHub runner дээр unique Minikube profile үүсгэж, Docker image build/load → apply → 3 Ready Pod → нэг Pod delete → шинэ UID-тай нэг Pod нөхөгдөж 3 Ready болох дарааллыг шалгана. Өмнөх/дараах Kubernetes API JSON, kubectl-ийн бодит текст, delete гаралт, node мэдээлэл, UI болон report screenshot хадгална. Cleanup нь зөвхөн энэ туршилтын profile-ийг устгана.

[Workflow](../.github/workflows/lab9-kubernetes.yml) нь албан Minikube v1.39.0 binary-ийн SHA256-г шалгаж суулгана. Энэ компьютерт Docker/Minikube байхгүй тул бодит cluster туршилтыг GitHub-ийн Ubuntu runner дээр гүйцэтгэнэ. [Бодит run 47160025919](https://github.com/B232270013/csa316/actions/runs/47160025919), commit c43bb55, амжилттай. Artifact-ийг татаж evidence-д нэмсэн.

## Локал давтан хийх команд

```bash
docker build -t social-event:1.0 .
minikube start --driver=docker
minikube image load social-event:1.0
kubectl apply -f lab9/deployment.yaml -f lab9/service.yaml
kubectl rollout status deployment/social-event
kubectl get pods -l app=social-event -o wide
kubectl delete pod <сонгосон-pod-нэр>
kubectl get pods -l app=social-event -w
kubectl port-forward service/social-event 8080:3000
```

http://localhost:8080 руу хандана. Туршилтын script нь дээрхийг unique profile дээр автоматжуулсан хувилбар.

## Хязгаар ба тайлбар

Энэ deployment нь in-memory demo тул replica бүрийн event өгөгдөл тусдаа, Pod устахад тухайн Pod-ийн түр өгөгдөл алдагдана. Self-healing нь ажиллах Pod-ийг нөхдөг, өгөгдлийг автоматаар сэргээдэг гэсэн үг биш. Бодит олон replica системд shared PostgreSQL ба migration/backup шаардлагатай. `pods-before.png`/`pods-after.png` нь Kubernetes-аас бодитоор авсан kubectl output-ийн HTML тайлангийн screenshot; terminal UI гэж дүр эсгээгүй. Эх JSON ба UID-ууд нь хамт хадгалагдана.

## Баталгаажсан self-healing

[Verification](evidence/verification.json): өмнө 3 Ready, дараа 3 Ready, устгасан UID жагсаалтаас гарсан, яг нэг шинэ UID үүссэн. [Өмнөх API JSON](evidence/pods-before.json), [дараах API JSON](evidence/pods-after.json), [устгасан Pod](evidence/deleted-pod.json), [өмнөх screenshot](evidence/pods-before.png), [дараах screenshot](evidence/pods-after.png), [бодит app](evidence/app.png). Эх run 47158030328 browser таталт дээр удааширсан тул цуцалж, runner-ийн бэлэн browser ашиглахаар зассан.
