import "@testing-library/jest-dom/vitest";

// jsdom doesn't implement these; Radix Popover and cmdk need them
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
Element.prototype.scrollIntoView ??= () => {};
window.scrollTo = () => {};
