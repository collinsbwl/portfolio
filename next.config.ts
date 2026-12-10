import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  /* config options here */
};

// Lets the app import .mdx files (the articles in content/writing).
const withMDX = createMDX({});

export default withMDX(nextConfig);
