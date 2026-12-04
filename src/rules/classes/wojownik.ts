import type { ClassConfig } from "./classTypes";

export const WOJOWNIK: ClassConfig = {
  gear: "Solidne ubranie, płaszcz z kapturem, wysokie buty, torba/plecak, cynowy dzbanek, sztućce, hubka z krzesiwem, koc, broń ręczna (miecz/topór/maczuga), nóż, hełm.",
  skills: {
    człowiek: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Taniec"], [20, "Rozbrajanie"],
      [25, "Uniki"], [30, "Powożenie"], [35, "Bystry wzrok"], [40, "Bardzo szybki"],
      [45, "Szybki refleks"], [50, "Szczęście"], [55, "Widzenie w ciemnościach"], [65, "Czytanie/Pisanie"],
      [75, "Jeździectwo"], [80, "Wspinaczka"], [85, "Śpiew"], [90, "Szósty zmysł"],
      [95, "Bardzo wytrzymały"], [100, "Bardzo silny"],
    ],
    elf: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Taniec"], [20, "Rozbrajanie"],
      [25, "Uniki"], [30, "Powożenie"], [35, "Bystry wzrok"], [40, "Bardzo szybki"],
      [45, "Szybki refleks"], [50, "Szczęście"], [55, "Widzenie w ciemnościach"], [65, "Czytanie/Pisanie"],
      [70, "Jeździectwo"], [75, "Wspinaczka"], [80, "Cichy chód na wsi"], [90, "Śpiew"],
      [95, "Szósty zmysł"], [100, "Bardzo wytrzymały"],
    ],
    krasnolud: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Taniec"], [20, "Rozbrajanie"],
      [25, "Uniki"], [30, "Powożenie"], [35, "Bystry wzrok"], [40, "Bardzo szybki"],
      [45, "Szybki refleks"], [50, "Widzenie w ciemnościach"], [60, "Czytanie/Pisanie"],
      [65, "Wspinaczka"], [70, "Śpiew"], [75, "Szósty zmysł"], [90, "Bardzo wytrzymały"],
      [100, "Bardzo silny"],
    ],
    halfling: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Taniec"], [20, "Rozbrajanie"],
      [25, "Uniki"], [30, "Powożenie"], [35, "Bystry wzrok"], [40, "Bardzo szybki"],
      [45, "Szybki refleks"], [50, "Szczęście"], [55, "Widzenie w ciemnościach"], [65, "Czytanie/Pisanie"],
      [70, "Wspinaczka"], [75, "Cichy chód na wsi"], [80, "Cichy chód w mieście"], [85, "Śpiew"],
      [90, "Szósty zmysł"], [95, "Bardzo wytrzymały"], [100, "Bardzo silny"],
    ],
  },
  careers: {
    człowiek: [
      [10, "Ochroniarz"], [20, "Robotnik"], [25, "Żołnierz okrętowy"], [35, "Najemnik"],
      [40, "Milicjant"], [45, "Szlachcic"], [55, "Banita"], [60, "Gladiator"],
      [65, "Zabijaka"], [70, "Żeglarz"], [80, "Sługa"], [90, "Żołnierz"],
      [95, "Giermek"], [100, "Strażnik miejski"],
    ],
    elf: [
      [10, "Ochroniarz"], [20, "Żołnierz okrętowy"], [30, "Najemnik"], [35, "Milicjant"],
      [45, "Szlachcic"], [50, "Banita"], [55, "Zabijaka"], [65, "Żeglarz"],
      [70, "Sługa"], [85, "Żołnierz"], [95, "Giermek"], [100, "Strażnik miejski"],
    ],
    krasnolud: [
      [10, "Ochroniarz"], [15, "Robotnik"], [25, "Najemnik"], [35, "Milicjant"],
      [40, "Szlachcic"], [45, "Banita"], [50, "Gladiator"], [55, "Zabijaka"],
      [60, "Sługa"], [70, "Żołnierz"], [75, "Giermek"], [85, "Zabójca trolli"],
      [95, "Wojownik podziemny"], [100, "Strażnik miejski"],
    ],
    halfling: [
      [15, "Ochroniarz"], [20, "Robotnik"], [30, "Milicjant"], [35, "Szlachcic"],
      [40, "Banita"], [55, "Sługa"], [70, "Żołnierz"], [80, "Giermek"],
      [100, "Strażnik miejski"],
    ],
  },
};
