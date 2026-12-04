import type { ClassConfig } from "./classTypes";

export const UCZONY: ClassConfig = {
  gear: "Lekkie ubranie, sandały lub miękkie buty, nóż za pasem, sakiewka.",
  skills: {
    człowiek: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Astronomia"], [20, "Gadanina"],
      [25, "Kryptografia"], [30, "Taniec"], [35, "Powożenie"], [40, "Bystry wzrok"],
      [45, "Ucieczka"], [50, "Bardzo szybki"], [55, "Heraldyka"], [60, "Szybki refleks"],
      [65, "Szczęście"], [70, "Czytanie/Pisanie"], [75, "Jeździectwo"], [80, "Cichy chód w mieście"],
      [85, "Szósty zmysł"], [90, "Geniusz arytmetyczny"], [95, "Bardzo wytrzymały"], [100, "Bardzo silny"],
    ],
    elf: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Astronomia"], [20, "Gadanina"],
      [25, "Kryptografia"], [30, "Taniec"], [35, "Etykieta"], [40, "Bystry wzrok"],
      [45, "Ucieczka"], [50, "Bardzo szybki"], [55, "Heraldyka"], [60, "Szybki refleks"],
      [65, "Szczęście"], [70, "Czytanie/Pisanie"], [75, "Jeździectwo"], [80, "Cichy chód na wsi"],
      [85, "Śpiew"], [90, "Szósty zmysł"], [95, "Geniusz arytmetyczny"], [100, "Bardzo wytrzymały"],
    ],
    krasnolud: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Gadanina"], [20, "Kryptografia"],
      [25, "Taniec"], [30, "Powożenie"], [35, "Bystry wzrok"], [40, "Ucieczka"],
      [45, "Heraldyka"], [50, "Szczęście"], [55, "Czytanie/Pisanie"], [60, "Wspinaczka"],
      [65, "Cichy chód w mieście"], [70, "Szósty zmysł"], [75, "Geniusz arytmetyczny"], [90, "Bardzo wytrzymały"],
      [100, "Bardzo silny"],
    ],
    halfling: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Astronomia"], [20, "Gadanina"],
      [25, "Kryptografia"], [30, "Taniec"], [35, "Powożenie"], [40, "Bystry wzrok"],
      [45, "Ucieczka"], [50, "Heraldyka"], [55, "Szybki refleks"], [60, "Szczęście"],
      [65, "Czytanie/Pisanie"], [70, "Wspinaczka"], [75, "Cichy chód w mieście"], [80, "Śpiew"],
      [85, "Szósty zmysł"], [90, "Geniusz arytmetyczny"], [95, "Bardzo wytrzymały"], [100, "Bardzo silny"],
    ],
  },
  careers: {
    człowiek: [
      [10, "Uczeń alchemika"], [20, "Czeladnik"], [25, "Druid"], [30, "Poborca podatkowy"],
      [35, "Zielarz"], [40, "Hipnotyzer"], [50, "Nowicjusz"], [55, "Aptekarz"],
      [60, "Uczeń medyka"], [70, "Skryba"], [75, "Wieszczek"], [80, "Żak"],
      [90, "Handlarz"], [100, "Uczeń czarodzieja"],
    ],
    elf: [
      [10, "Uczeń alchemika"], [15, "Czeladnik"], [30, "Zielarz"], [35, "Hipnotyzer"],
      [40, "Nowicjusz"], [45, "Aptekarz"], [50, "Uczeń medyka"], [55, "Skryba"],
      [65, "Wieszczek"], [70, "Żak"], [85, "Handlarz"], [100, "Uczeń czarodzieja"],
    ],
    krasnolud: [
      [10, "Uczeń alchemika"], [20, "Czeladnik"], [35, "Inżynier"], [40, "Poborca podatkowy"],
      [45, "Nowicjusz"], [55, "Aptekarz"], [60, "Uczeń medyka"], [70, "Skryba"],
      [75, "Wieszczek"], [80, "Żak"], [98, "Handlarz"], [100, "Uczeń czarodzieja"],
    ],
    halfling: [
      [10, "Uczeń alchemika"], [25, "Czeladnik"], [30, "Poborca podatkowy"], [40, "Zielarz"],
      [45, "Nowicjusz"], [55, "Aptekarz"], [60, "Uczeń medyka"], [70, "Skryba"],
      [75, "Wieszczek"], [80, "Żak"], [98, "Handlarz"], [100, "Uczeń czarodzieja"],
    ],
  },
};
