"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/** Small reveal primitive adapted from the Motion Primitives pattern library. */
export default function MotionReveal({children,className="",stagger=false}:{children:ReactNode;className?:string;stagger?:boolean}) {
  const reduce=useReducedMotion();
  return <motion.div className={className} initial={reduce?false:{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.12}} transition={{duration:0.42,ease:[0.22,1,0.36,1],staggerChildren:stagger?0.07:0}}>{children}</motion.div>;
}
