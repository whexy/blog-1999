import React from "react";

import Callout from "@/components/MDX/Layouts/Callout";
import { Dialog, DialogBack } from "@/components/MDX/Layouts/Dialog";
import ImgComponent from "@/components/MDX/Overload/ImgComponent";
import CodeComponent from "@/components/MDX/Overload/CodeComponent";
import Diagram from "@/components/MDX/Layouts/Diagram";
import TypstDiagram from "@/components/MDX/Layouts/TypstDiagram";
import QuoteComponent from "@/components/MDX/Layouts/QuoteComponent";
import Small from "@/components/MDX/Layouts/Small";
import GithubRepo from "@/components/MDX/Extern/GithubRepo";
import Bilibili from "@/components/MDX/Extern/Bilibili";

import Depth3D from "@/components/UI/Animation/Depth3D";

const staticComponents = {
  pre: CodeComponent,
  Quote: QuoteComponent,
  Small,
  Callout,
  TypstDiagram,
  Dialog,
  DialogBack,
  GithubRepo,
  Bilibili,
  AnimatedFancyCard: Depth3D,
};

export function createMDXComponents(postSlug: string) {
  return {
    ...staticComponents,
    img: (props: React.ComponentProps<"img">) => (
      <ImgComponent
        postSlug={postSlug}
        src={typeof props.src === "string" ? props.src : undefined}
        alt={props.alt}
      />
    ),
    Diagram: (
      props: Omit<React.ComponentProps<typeof Diagram>, "postSlug">,
    ) => <Diagram {...props} postSlug={postSlug} />,
  };
}
