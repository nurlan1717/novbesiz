// Nümunə məlumatlar. Real salonla sınamazdan əvvəl buranı dəyiş.
// service: minutes = müddət, price = manatla qiymət
export const SALONS = [
  {
    id: 1,
    name: 'Nümunə Gözəllik Salonu',
    category: 'Gözəllik Salonu',
    address: 'Bakı, Nizami küç. 42 (nümunə ünvan 1)',
    rating: '4.9',
    reviews: 148,
    open: '10:00',
    close: '20:00',
    services: [
      { id: 1, name: 'Saç kəsimi', minutes: 60, price: 25 },
      { id: 2, name: 'Saç düzümü', minutes: 60, price: 30 },
      { id: 3, name: 'Manikür', minutes: 90, price: 25 },
      { id: 4, name: 'Qaş düzəltmə', minutes: 30, price: 10 },
    ],
    masters: [
      { id: 1, name: 'Usta A', role: 'Stilist' },
      { id: 2, name: 'Usta B', role: 'Manikür ustası' },
    ],
  },
  {
    id: 2,
    name: 'Nümunə Bərbər',
    category: 'Barbershop',
    address: 'Bakı, Fəvvarələr meydanı 8 (nümunə ünvan 2)',
    rating: '4.8',
    reviews: 214,
    open: '09:00',
    close: '21:00',
    services: [
      { id: 5, name: 'Saç kəsimi', minutes: 30, price: 12 },
      { id: 6, name: 'Saqqal', minutes: 30, price: 8 },
      { id: 7, name: 'Saç və saqqal', minutes: 60, price: 18 },
    ],
    masters: [
      { id: 3, name: 'Usta C', role: 'Baş bərbər' },
      { id: 4, name: 'Usta D', role: 'Bərbər' },
    ],
  },
]
