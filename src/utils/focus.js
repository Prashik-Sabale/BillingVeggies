export const quantityInputId = (productId) => `quantity-${productId}`

// Waits for React to render, and for a closing dialog to hand back focus.
export const focusSoon = (getElement) =>
  setTimeout(() => getElement()?.focus(), 0)

// Touch users would get the on-screen keyboard over the vegetables on every tap.
export const hasMouse = () => window.matchMedia('(pointer: fine)').matches
