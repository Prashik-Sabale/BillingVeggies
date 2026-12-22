// step: change per +/- press. initial: quantity added per tap.
export const UNITS = {
  kg: { label: 'KG', step: 0.25, initial: 1 },
  gram: { label: 'Gram', step: 50, initial: 100 },
  piece: { label: 'Piece', step: 1, initial: 1 },
  bunch: { label: 'Bunch', step: 1, initial: 1 },
}

export const CATEGORIES = [
  'Leafy Vegetables',
  'Root Vegetables',
  'Fruits & Vegetables',
  'Other',
]

const [LEAFY, ROOT, FRUIT, OTHER] = CATEGORIES

const SAMPLE_ROWS = [
  ['potato', 'Potato', 30, 'kg', ROOT],
  ['onion', 'Onion', 40, 'kg', ROOT],
  ['tomato', 'Tomato', 50, 'kg', FRUIT],
  ['green-chilli', 'Green Chilli', 80, 'kg', FRUIT],
  ['carrot', 'Carrot', 60, 'kg', ROOT],
  ['cabbage', 'Cabbage', 30, 'kg', LEAFY],
  ['cauliflower', 'Cauliflower', 40, 'kg', OTHER],
  ['brinjal', 'Brinjal', 45, 'kg', FRUIT],
  ['cucumber', 'Cucumber', 35, 'kg', FRUIT],
  ['spinach', 'Spinach', 20, 'bunch', LEAFY],
  ['coriander', 'Coriander', 15, 'bunch', LEAFY],
  ['lemon', 'Lemon', 5, 'piece', FRUIT],
  ['capsicum', 'Capsicum', 70, 'kg', FRUIT],
  ['beetroot', 'Beetroot', 40, 'kg', ROOT],
  ['ginger', 'Ginger', 100, 'kg', ROOT],
  ['garlic', 'Garlic', 120, 'kg', ROOT],
  ['lady-finger', 'Lady Finger', 50, 'kg', FRUIT],
  ['green-peas', 'Green Peas', 80, 'kg', FRUIT],
  ['radish', 'Radish', 30, 'kg', ROOT],
  ['pumpkin', 'Pumpkin', 35, 'kg', FRUIT],
]

export const SAMPLE_VEGETABLES = SAMPLE_ROWS.map(
  ([id, name, price, unit, category]) => ({
    id,
    name,
    price,
    unit,
    category,
    icon: id,
    active: true,
  }),
)
