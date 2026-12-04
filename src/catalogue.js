// Sample events are explicitly marked in the interface. Dates stay useful on first launch.
function catalogue(now = new Date()) {
  const entries = [
    ['Хотын хэмнэл: Live music night', 'music', 'concert', 2, 19, 'Улаанбаатар · Community stage', 'Хөгжимд дуртай хүмүүс нэг дор. Акустик тоглолт сонсож, шинэ уран бүтээлчидтэй танилцан, хотын нэгэн үдшийг хамтдаа өнгөрүүлцгээе.', 120],
    ['Богд уулын өглөөний алхалт', 'outdoor', 'hiking', 3, 8, 'Улаанбаатар · Зайсангийн ам', 'Дэлгэцээсээ түр холдоод цэвэр агаарт гаръя. Хөнгөн маршрутаар хамтдаа алхаж, оргилоос хотыг тольдон, халуун цайтайгаа амарна. Алхалтын гутал, ус, дулаан хувцсаа авчраарай.', 30],
    ['Design & Coffee: бүтээлч уулзалт', 'technology', 'workshop', 5, 14, 'Улаанбаатар · Creative space', 'Дизайнер, хөгжүүлэгч, шинэхэн санаатай хүн бүрд нээлттэй уулзалт. Өөрийн ажлаа хуваалцаж, жижиг багийн дасгал хийж, нэг аяга кофены цаана шинэ хамтрагчтай болоорой.', 40],
    ['Өнгө, мэдрэмж, уран зураг', 'art', 'art', 6, 13, 'Улаанбаатар · Art studio', 'Зурж чаддаг байх албагүй. Өнгөөр өөрийгөө илэрхийлж, анхны бүтээлээ хийж үзэх тайван, бүтээлч өдөр. Материалын талаар зохион байгуулагчтай урьдчилан ярилцаарай.', 20],
    ['Coffee & Conversations', 'community', 'coffee', 8, 11, 'Улаанбаатар · Community café', 'Шинэ хүмүүстэй танилцаж, ном, аялал, өдөр тутмын жижиг баяр баясгалангийн тухай ярилцах өглөө. Ганцаараа ирж болно — энд хүн бүр шинэ танил.', 25],
    ['Sunday Run Club · Эхний 5 км', 'sport', 'running', 9, 9, 'Улаанбаатар · Үндэсний цэцэрлэгт хүрээлэн', 'Анхлан гүйгчид болон тогтмол гүйдэг бүх хүнд нээлттэй. Хамтдаа бие халааж, өөрийн хурдаар 5 км гүйгээд сунгалт хийнэ. Хурд бус, хамтдаа эхлэх нь чухал.', 50],
  ];
  return entries.map(([title, category, cover, days, hour, location, description, capacity], index) => {
    const date = new Date(now);
    date.setDate(date.getDate() + days);
    date.setHours(hour, 0, 0, 0);
    return {id:`00000000-0000-4000-8000-00000000000${index + 1}`, title, category, cover,
      date:date.toISOString(), location, description, capacity, organizer:'Social Event Community', demo:true};
  });
}
module.exports = {catalogue};
