import * as React from "react"
import { cn } from "cn"

type SlotProps = {
  className?: string
  children?: React.ReactNode
}

function renderSlot<T extends keyof React.JSX.IntrinsicElements>(
  Tag: T,
  render: React.ReactElement | undefined,
  {
    className,
    children,
    ...props
  }: React.ComponentProps<T> & { "data-slot": string }
) {
  if (render) {
    const renderProps = render.props as SlotProps
    return React.cloneElement(render, {
      ...props,
      ...renderProps,
      className: cn(className, renderProps.className),
      children: renderProps.children ?? children,
    } as Partial<SlotProps>)
  }

  return React.createElement(Tag, { className, ...props }, children)
}

function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "group/card flex flex-col overflow-hidden rounded-xl border border-border bg-outer-card text-sm text-card-foreground [--card-inset:--spacing(2)] [--card-spacing:--spacing(4)] data-[size=sm]:[--card-inset:--spacing(1.5)] data-[size=sm]:[--card-spacing:--spacing(3)] *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-x-4 gap-y-1 p-(--card-spacing) has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({
  className,
  render,
  ...props
}: React.ComponentProps<"h2"> & { render?: React.ReactElement }) {
  return renderSlot("h2", render, {
    "data-slot": "card-title",
    className: cn(
      "font-heading text-sm font-semibold tracking-tight text-foreground group-data-[size=sm]/card:text-xs",
      className
    ),
    ...props,
  })
}

function CardDescription({
  className,
  render,
  ...props
}: React.ComponentProps<"p"> & { render?: React.ReactElement }) {
  return renderSlot("p", render, {
    "data-slot": "card-description",
    className: cn("text-xs text-muted-foreground", className),
    ...props,
  })
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-start-1 shrink-0 self-center justify-self-end group-has-data-[slot=card-description]/card-header:row-span-2",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        "mx-(--card-inset) mb-(--card-inset) rounded-lg border border-inner-border bg-inner-card p-(--card-spacing) first:mt-(--card-inset)",
        className
      )}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center gap-2 px-(--card-spacing) pt-(--card-inset) pb-(--card-spacing) [.border-t]:pt-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
