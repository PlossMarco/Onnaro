/// <reference types="nativewind/types" />

// Metro turns the Tailwind entry point into a side-effect import. TypeScript
// has no notion of CSS modules, so declare them as untyped.
declare module '*.css';
