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
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & {
  size?: "default" | "sm"
  variant?: "default" | "stacked"
}) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-variant={variant}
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
        "group/card-header @container/card-header grid auto-rows-min items-start gap-x-4 gap-y-1 p-(--card-spacing) group-data-[variant=stacked]/card:px-(--card-spacing) group-data-[variant=stacked]/card:py-3 has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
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
        "col-start-2 row-start-1 shrink-0 self-center justify-self-end group-has-data-[slot=card-description]/card-header:row-end-3",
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
        "mx-(--card-inset) mb-(--card-inset) rounded-lg border border-inner-border bg-inner-card p-(--card-spacing) first:mt-(--card-inset) group-data-[variant=stacked]/card:mx-0 group-data-[variant=stacked]/card:mb-0 group-data-[variant=stacked]/card:rounded-t-xl group-data-[variant=stacked]/card:rounded-b-none group-data-[variant=stacked]/card:border-x-0 group-data-[variant=stacked]/card:border-b-0 group-data-[variant=stacked]/card:first:mt-0 group-data-[variant=stacked]/card:first:rounded-t-none group-data-[variant=stacked]/card:first:border-t-0",
        className
      )}
      {...props}
    />
  )
}

function CardSection({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-section"
      className={cn(
        "border-t border-inner-border pt-(--card-spacing) first:border-t-0 first:pt-0",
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
        "flex items-center gap-2 px-(--card-spacing) pt-(--card-inset) pb-(--card-spacing) group-data-[variant=stacked]/card:border-t group-data-[variant=stacked]/card:border-inner-border group-data-[variant=stacked]/card:py-3 [.border-t]:pt-(--card-spacing)",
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
  CardSection,
}
