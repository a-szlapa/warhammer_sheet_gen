import type { ClassConfig } from "./classTypes";

export const LOTR: ClassConfig = {
  gear: "Mocne, znoszone ubranie, wysokie buty lub kamasze, nóż za pasem lub w cholewie, dobrze ukryta sakiewka.",
  skills: {
    człowiek: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Gadanina"], [20, "Przekupstwo"],
      [25, "Taniec"], [30, "Uniki"], [35, "Bystry wzrok"], [40, "Ucieczka"],
      [45, "Bardzo szybki"], [50, "Szybki refleks"], [55, "Szczęście"], [60, "Widzenie w ciemnościach"],
      [65, "Jeździectwo"], [70, "Wspinaczka"], [75, "Cichy chód na wsi"], [80, "Cichy chód w mieście"],
      [85, "Śpiew"], [90, "Szósty zmysł"], [95, "Bijatyka"], [100, "Bardzo wytrzymały"],
    ],
    elf: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Gadanina"], [20, "Przekupstwo"],
      [25, "Taniec"], [30, "Uniki"], [35, "Bystry wzrok"], [40, "Ucieczka"],
      [45, "Bardzo szybki"], [50, "Szybki refleks"], [55, "Szczęście"], [60, "Widzenie w ciemnościach"],
      [65, "Jeździectwo"], [70, "Wspinaczka"], [75, "Cichy chód na wsi"], [80, "Cichy chód w mieście"],
      [85, "Śpiew"], [90, "Szósty zmysł"], [95, "Bijatyka"], [100, "Bardzo silny"],
    ],
    krasnolud: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Gadanina"], [20, "Przekupstwo"],
      [25, "Taniec"], [30, "Uniki"], [35, "Bystry wzrok"], [40, "Ucieczka"],
      [45, "Szczęście"], [50, "Widzenie w ciemnościach"], [55, "Wspinaczka"], [60, "Śpiew"],
      [65, "Szósty zmysł"], [70, "Bijatyka"], [90, "Bardzo wytrzymały"], [100, "Bardzo silny"],
    ],
    halfling: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Gadanina"], [20, "Przekupstwo"],
      [25, "Taniec"], [30, "Uniki"], [35, "Bystry wzrok"], [40, "Ucieczka"],
      [45, "Szybki refleks"], [50, "Szczęście"], [55, "Widzenie w ciemnościach"], [60, "Wspinaczka"],
      [65, "Cichy chód na wsi"], [70, "Cichy chód w mieście"], [75, "Śpiew"], [80, "Szósty zmysł"],
      [85, "Bijatyka"], [95, "Bardzo wytrzymały"], [100, "Bardzo silny"],
    ],
  },
  careers: {
    człowiek: [
      [5, "Podżegacz"], [15, "Rajfur"], [25, "Żebrak"], [35, "Cyrkowiec"],
      [45, "Oprych"], [50, "Szuler"], [55, "Porywacz zwłok"], [60, "Strażnik więzienny"],
      [65, "Wędrowny kramarz"], [70, "Gawędziarz"], [75, "Bydłokrad"], [80, "Przemytnik"],
      [95, "Złodziej"], [100, "Hiena cmentarna"],
    ],
    elf: [
      [5, "Podżegacz"], [10, "Rajfur"], [25, "Cyrkowiec"], [30, "Oprych"],
      [40, "Szuler"], [50, "Minstrel"], [60, "Wędrowny kramarz"], [70, "Gawędziarz"],
      [75, "Bydłokrad"], [85, "Przemytnik"], [100, "Złodziej"],
    ],
    krasnolud: [
      [5, "Rajfur"], [10, "Żebrak"], [15, "Cyrkowiec"], [20, "Oprych"],
      [25, "Szuler"], [35, "Porywacz zwłok"], [45, "Strażnik więzienny"], [50, "Wędrowny kramarz"],
      [55, "Gawędziarz"], [60, "Bydłokrad"], [70, "Przemytnik"], [90, "Złodziej"],
      [100, "Hiena cmentarna"],
    ],
    halfling: [
      [5, "Podżegacz"], [10, "Rajfur"], [15, "Żebrak"], [25, "Cyrkowiec"],
      [30, "Oprych"], [35, "Szuler"], [40, "Porywacz zwłok"], [45, "Strażnik więzienny"],
      [55, "Wędrowny kramarz"], [65, "Gawędziarz"], [70, "Bydłokrad"], [80, "Przemytnik"],
      [95, "Złodziej"], [100, "Hiena cmentarna"],
    ],
  },
};
