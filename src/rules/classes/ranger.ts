import type { ClassConfig } from "./classTypes";

export const RANGER: ClassConfig = {
  gear: "Podróżne ubranie, kapelusz, płaszcz z kapturem, mocne skórzane buty, torba/plecak, koce, sztućce, hubka i krzesiwo, kociołek, manierka, miecz lub topór, mały nóż w pochwie.",
  skills: {
    człowiek: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Astronomia"], [20, "Taniec"],
      [30, "Powożenie"], [35, "Bystry wzrok"], [40, "Bardzo szybki"], [45, "Szybki refleks"],
      [50, "Szczęście"], [55, "Widzenie w ciemnościach"], [60, "Wyczucie kierunku"], [65, "Warzenie trucizn (ziołowych)"],
      [70, "Czytanie/Pisanie"], [75, "Jeździectwo"], [80, "Wspinaczka"], [85, "Śpiew"],
      [90, "Szósty zmysł"], [95, "Bardzo wytrzymały"], [100, "Bardzo silny"],
    ],
    elf: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Astronomia"], [20, "Taniec"],
      [25, "Powożenie"], [35, "Bardzo szybki"], [40, "Szybki refleks"], [45, "Szczęście"],
      [50, "Widzenie w ciemnościach"], [55, "Wyczucie kierunku"], [60, "Warzenie trucizn (ziołowych)"], [65, "Czytanie/Pisanie"],
      [70, "Jeździectwo"], [75, "Wspinaczka"], [80, "Cichy chód na wsi"], [90, "Śpiew"],
      [95, "Szósty zmysł"], [100, "Bardzo wytrzymały"],
    ],
    krasnolud: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Astronomia"], [20, "Taniec"],
      [30, "Powożenie"], [35, "Bystry wzrok"], [40, "Bardzo szybki"], [45, "Szybki refleks"],
      [50, "Widzenie w ciemnościach"], [55, "Wyczucie kierunku"], [60, "Czytanie/Pisanie"], [65, "Wspinaczka"],
      [70, "Śpiew"], [75, "Szósty zmysł"], [90, "Bardzo wytrzymały"], [100, "Bardzo silny"],
    ],
    halfling: [
      [5, "Czuły słuch"], [10, "Oburęczność"], [15, "Astronomia"], [20, "Taniec"],
      [30, "Powożenie"], [35, "Bystry wzrok"], [40, "Bardzo szybki"], [45, "Szybki refleks"],
      [50, "Szczęście"], [55, "Widzenie w ciemnościach"], [60, "Wyczucie kierunku"], [65, "Warzenie trucizn (ziołowych)"],
      [70, "Czytanie/Pisanie"], [75, "Wspinaczka"], [80, "Cichy chód na wsi"], [85, "Śpiew"],
      [90, "Szósty zmysł"], [95, "Bardzo wytrzymały"], [100, "Bardzo silny"],
    ],
  },
  careers: {
    człowiek: [
      [5, "Przewoźnik"], [10, "Łowca nagród"], [15, "Woźnica"], [20, "Rybak"],
      [30, "Gajowy"], [40, "Pasterz"], [45, "Myśliwy"], [50, "Poganiacz mułów"],
      [55, "Przepatrywacz"], [60, "Pilot"], [65, "Poszukiwacz złota"], [70, "Szczurołap"],
      [75, "Strażnik dróg"], [80, "Mytnik"], [90, "Traper"], [100, "Drwal"],
    ],
    elf: [
      [10, "Przewoźnik"], [15, "Łowca nagród"], [20, "Woźnica"], [30, "Rybak"],
      [40, "Gajowy"], [50, "Pasterz"], [60, "Myśliwy"], [65, "Poganiacz mułów"],
      [70, "Przepatrywacz"], [80, "Pilot"], [90, "Traper"], [100, "Drwal"],
    ],
    krasnolud: [
      [10, "Łowca nagród"], [15, "Woźnica"], [20, "Gajowy"], [25, "Myśliwy"],
      [35, "Poganiacz mułów"], [55, "Poszukiwacz złota"], [65, "Szczurołap"], [70, "Strażnik dróg"],
      [85, "Goniec"], [90, "Mytnik"], [100, "Traper"],
    ],
    halfling: [
      [5, "Woźnica"], [10, "Rybak"], [20, "Gajowy"], [30, "Pasterz"],
      [40, "Myśliwy"], [50, "Poganiacz mułów"], [65, "Szczurołap"], [70, "Strażnik dróg"],
      [75, "Mytnik"], [85, "Traper"], [100, "Drwal"],
    ],
  },
};
