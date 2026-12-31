"use client"

import Image from "next/image"

import {
  useSidebar,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuLabel,
} from "@workspace/ui/components/dropdown-menu"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/avatar"

import { Kbd } from "@workspace/ui/components/kbd"
import { Skeleton } from "@workspace/ui/components/skeleton"

import { authClient } from "@/lib/auth-client"

import * as Icons from "lucide-react"
import { NavigationItem } from "./navigationTypes"
import { TeamSelector } from "./team-selector"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@workspace/ui/components/tooltip"

import { useTheme } from "next-themes"
import { GithubSVG } from "@/components/icons"
import { useRouter } from "next/navigation"

export function AppSidebar({ navigation }: { navigation: NavigationItem[] }) {
  const pathname = usePathname()

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center justify-between pt-3 pr-2 pb-1 pl-1 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-2 group-data-[collapsible=icon]:px-0">
          <div className="group-data-[collapsible=icon]:hidden">
            <Link href="/" className="flex h-8 items-center">
              <Image
                src="/light-orca-brand-text.svg"
                alt="Orca logo"
                width={75}
                height={20}
                className="h-5 w-auto dark:hidden"
              />
              <Image
                src="/dark-orca-brand-text.svg"
                alt="Orca logo"
                width={75}
                height={20}
                className="hidden h-5 w-auto dark:block"
              />
            </Link>
          </div>

          <div className="hidden group-data-[collapsible=icon]:block">
            <Link href="/" className="flex h-8 items-center justify-center">
              <Image
                src="/light-orca-logo.svg"
                alt="Orca logo"
                width={20}
                height={20}
                className="size-5 dark:hidden"
              />
              <Image
                src="/dark-orca-logo.svg"
                alt="Orca logo"
                width={20}
                height={20}
                className="hidden size-5 dark:block"
              />
            </Link>
          </div>

          <div className="flex items-center gap-1 text-muted-foreground group-data-[collapsible=icon]:flex-col">
            <SidebarTrigger />
            <SearchTrigger />
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {navigation.map((item, index) => (
          <NavigationSection key={index} item={item} pathname={pathname} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarAvatar />
      </SidebarFooter>
    </Sidebar>
  )
}

function NavigationSection({
  item,
  pathname,
  inCategory = false,
}: {
  item: NavigationItem
  pathname: string
  inCategory?: boolean
}) {
  switch (item.type) {
    case "separator":
      return <SidebarSeparator className="mx-2 my-1 w-auto" />
    case "ui":
      return inCategory ? (
        <>{item.element}</>
      ) : (
        <div className="px-2">{item.element}</div>
      )
    case "link": {
      const Icon = item.icon
      return (
        <SidebarMenuItem className="mt-1">
          <SidebarMenuButton
            isActive={pathname === item.href}
            tooltip={item.name}
            render={<Link href={item.href} />}
          >
            <Icon />
            <span>{item.name}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      )
    }
    case "category":
      return (
        <SidebarGroup>
          {item.name && (
            <SidebarGroupLabel className="text-sm font-medium text-muted-foreground">
              {item.name}
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>
              {item.items.map((child, index) => (
                <NavigationSection
                  key={index}
                  item={child}
                  pathname={pathname}
                  inCategory
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      )
  }
}

function SearchTrigger() {
  const { state } = useSidebar()
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button variant="ghost" size="icon">
            <Icons.Search className="size-[18px]" strokeWidth={2} />
          </Button>
        }
      />
      <TooltipContent side={state === "collapsed" ? "right" : "bottom"}>
        Search
        <Kbd>Ctrl+Shift+P</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}

function SidebarAvatar() {
  const { state } = useSidebar()
  const { data: session, isPending } = authClient.useSession()
  const { theme, setTheme } = useTheme()
  const router = useRouter()

  async function signOut() {
    await authClient.signOut()
    router.push("/auth/login")
  }

  if (isPending) {
    return (
      <div className="flex w-full items-center gap-2.5 py-1.5 pr-2 pl-0.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
        <Skeleton className="size-9 shrink-0 rounded-lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 group-data-[collapsible=icon]:hidden">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3 w-32" />
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            className="flex h-auto w-full items-center justify-start gap-2.5 py-1.5 pr-2 pl-0.5 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:rounded-full group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:hover:bg-transparent! group-data-[collapsible=icon]:active:translate-y-0! group-data-[collapsible=icon]:aria-expanded:bg-transparent!"
            variant="sidebarGhost"
          >
            <Avatar className="size-9 shrink-0">
              <AvatarImage
                src={session.user.image || ""}
                alt={`${session.user.name}'s Avatar`}
              />
              <AvatarFallback>
                {session.user.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex min-w-0 flex-1 flex-col items-start justify-center text-left group-data-[collapsible=icon]:hidden">
              <span className="w-full truncate text-sm font-medium">
                {session.user.name}
              </span>
              <span className="w-full truncate text-xs text-muted-foreground">
                {session.user.email}
              </span>
            </div>

            <Icons.EllipsisVertical className="ml-auto size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden" />
          </Button>
        }
      />
      <DropdownMenuContent
        side={state === "collapsed" ? "right" : "top"}
        align="start"
        className="w-56"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-0">
            <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
              <Avatar className="size-9">
                <AvatarImage
                  src={session.user.image || ""}
                  alt={`${session.user.name}'s Avatar`}
                />
                <AvatarFallback>
                  {session.user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm">
                <span className="truncate font-medium text-primary">
                  {session.user.name}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {session.user.email}
                </span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push("https://orca.linuskang.au")}
        >
          <Icons.Home />
          Home page
          <Icons.ExternalLink className="ml-auto" />
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => router.push("https://orca.linuskang.au/docs")}
        >
          <Icons.BookText />
          Docs
          <Icons.ExternalLink className="ml-auto" />
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => router.push("https://github.com/linuskang/orca")}
        >
          <GithubSVG />
          Github
          <Icons.ExternalLink className="ml-auto" />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Icons.MessageSquareHeart />
          Give Feedback
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="flex items-center gap-2">
            <Icons.Palette />
            Theme
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-40" sideOffset={10}>
            <DropdownMenuItem
              closeOnClick={false}
              className="flex items-center gap-2"
              onClick={() => setTheme("system")}
            >
              <Icons.Laptop />
              System
              {theme === "system" && (
                <Icons.Check className="ml-auto text-primary" />
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              closeOnClick={false}
              className="flex items-center gap-2"
              onClick={() => setTheme("light")}
            >
              <Icons.Sun />
              Light
              {theme === "light" && (
                <Icons.Check className="ml-auto text-primary" />
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              closeOnClick={false}
              className="flex items-center gap-2"
              onClick={() => setTheme("dark")}
            >
              <Icons.Moon />
              Dark
              {theme === "dark" && (
                <Icons.Check className="ml-auto text-primary" />
              )}
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem onClick={() => router.push("/my/settings")}>
          <Icons.Cog />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={signOut}>
          <Icons.LogOut />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
