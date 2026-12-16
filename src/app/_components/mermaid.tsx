"use client";

import type React from "react";
import { useEffect, useRef } from "react";

export interface MermaidProps {
	children: React.ReactNode[] | React.ReactNode | undefined;
}

export function Mermaid({ children }: MermaidProps) {
	const ref = useRef<HTMLElement>(null);
	useEffect(() => {
		const node = ref.current;
		if (!node) {
			return;
		}
		let unmounted = false;
		// Turbopack loads every client chunk a route references, so a static
		// import would make all posts download mermaid. Load it only here.
		import("mermaid")
			.then(({ default: mermaid }) => {
				// The reader may have left the page while mermaid was loading.
				if (unmounted) {
					return;
				}
				// mermaid 12 changed the default theme, look and layout.
				// Keep the appearance that existing diagrams were written for.
				mermaid.initialize({
					theme: "default",
					look: "classic",
					layout: "dagre",
				});
				return mermaid.run({
					nodes: [node],
				});
			})
			.catch((error: unknown) => {
				// Rendering fails if the element goes away mid-render; ignore that.
				// Report anything else, such as a syntax error in the diagram.
				if (!unmounted) {
					console.error("Failed to render mermaid diagram", error);
				}
			});
		return () => {
			unmounted = true;
		};
	}, []);
	return <code ref={ref}>{children}</code>;
}
