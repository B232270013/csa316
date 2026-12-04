# Бэлэн асуулт, хариулт

## Яагаад layered modular monolith сонгосон бэ?

Хоёр хүний жижиг багт нэг серверийг build/deploy хийхэд хялбар. UI, validation/service, repository тусгаарлах нь дүрмийг дангаар тестлэх, дараа нь group/event модулийг нэмэх суурь болно. Диаграм нь зорьж буй загвар, одоогийн код MVP хүрээтэй.

## Validation-ийн алдааг яаж шалгасан бэ?

Calendar overflow, locale date, description truncation, trim-ийн дарааллыг бодит before/after probe-оор харьцуулж, 26 unit ба 3 HTTP regression тестээр баталсан.

## Kubernetes-ийн 3 replica ба self-healing юу баталсан бэ?

Нэг Pod устахад Deployment controller шинэ UID-тай Pod үүсгэж 3 Ready болгосныг API JSON-оор шалгасан. Энэ нь availability механизмыг харуулсан; in-memory өгөгдөл Pod бүрд тусдаа тул өгөгдөл сэргэсэн гэсэн баталгаа биш. Shared PostgreSQL нь дараагийн production хүрээнд шаардлагатай.

## Бүх шаардлага болон DORA-ийн багийн түвшин батлагдсан уу?

Event create/list, хайлт, календарь, хадгалалт, browser-specific бүртгэл болон validation шалгагдсан; CI/container/monitoring-ийн өмнөх commit-уудын demo нотолгоо хадгалагдсан. Auth/group/registration-ийн бүрэн FR нь backlog-д байгаа. DORA-ийн 10 deploy нь simulation, 2024 түүхэн profile-тэй сургалтын харьцуулалт; бодит production багийн ангилал, SLA гэж үзэхгүй.
