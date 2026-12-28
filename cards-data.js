/* ============================================================
   REAL CARDS FOR SALE: this is the only file you edit to add,
   change or sell a card. The cards page and the homepage both
   read from it.

   ADD A CARD    copy a block below, paste it at the top of the list,
                 change the details, and put its photos in images/cards/
   MARK AS SOLD  change  status: 'available'  to  status: 'sold'
   ON HOLD       use     status: 'hold'
   REMOVE        delete the whole { ... }, block

   id        short and unique, no spaces. It becomes the shareable link:
             cardvaultcustoms.com/cards.html#blastoise-ex-151-tag10
   type      'slab' for graded, 'raw' for ungraded
   price     CAD, numbers only, NOT including shipping
   shipping  tracked shipping within Canada, CAD, numbers only. It is added on
             top of the price. Everywhere else is quoted by message. The free
             shipping over $75 offer is for custom cards only, never these.
   payLink   the Stripe payment link for THIS card (https://buy.stripe.com/...),
             limited to one payment. Leave it as '' and the card shows
             "Message us to buy" instead. To make one, run paymentLink() in
             Apps Script with:
               amount  price + shipping (650 + 24.95 = 674.95)
               ship    ['CA'], because the amount only covers Canada
               note    your own thank-you message, or the buyer is told to
                       expect a design proof
   photos    first one is the main photo; add as many as you like
   notes     anything a buyer should know, especially flaws

   The price and shipping here are only what the page displays. Stripe charges
   whatever the payment link says, so make a new link whenever either changes.
   ============================================================ */
window.CVC_CARDS = [
  {
    id: 'blastoise-ex-151-tag10',
    type: 'slab',
    status: 'available',
    name: 'Blastoise ex',
    set: 'Pokémon Scarlet & Violet 151',
    number: '200/165',
    rarity: 'Special Illustration Rare',
    year: 2023,
    language: 'English',
    grader: 'TAG',
    grade: '10',
    gradeLabel: 'Gem Mint',
    cert: 'J2771586',
    price: 650,
    shipping: 24.95,
    payLink: '',
    photos: [
      { src: 'images/cards/blastoise-ex-151-tag10-1.webp', caption: 'Edited: glare removed, colour corrected, background replaced' },
      { src: 'images/cards/blastoise-ex-151-tag10-2.webp', caption: 'Original photo, unedited' }
    ],
    notes: 'You will receive the exact slab pictured. Please look at the unedited photo for the condition of the case.'
  }

  /* RAW CARD TEMPLATE: copy from the { to the }, and put a comma after the
     block above it.

  {
    id: 'card-name-set-raw',
    type: 'raw',
    status: 'available',
    name: 'Card name',
    set: 'Set name',
    number: '000/000',
    rarity: 'Rarity',
    year: 2024,
    language: 'English',
    condition: 'Near Mint',
    price: 0,
    shipping: 0,
    payLink: '',
    photos: [
      { src: 'images/cards/card-name-front.webp', caption: 'Front' },
      { src: 'images/cards/card-name-back.webp', caption: 'Back' }
    ],
    notes: ''
  }
  */
];
