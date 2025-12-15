import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useEffect, useRef, useState } from 'react';
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from '@/components/ui/navigation-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Bell, LogOut, Settings, HelpCircle } from 'lucide-react';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { useAuth } from '@/hooks/useAuth';
import { useCoreData, useNotificationMutations } from '@/hooks/useCoreData';
import { NotificationCard, type BaseNotification } from '@/components/shared/notification-card';
import { FeedbackDialog } from '@/components/shared/feedback-dialog';

// Logo component using the image from public folder
const Logo = (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
  return (
    <img
      src="/ti-logo.png"
      alt="TrackImmo Logo"
      className="h-8 w-auto"
      {...props}
    />
  );
};

// Hamburger icon component
const HamburgerIcon = ({ className, ...props }: React.SVGAttributes<SVGElement>) => (
  <svg
    className={cn('pointer-events-none', className)}
    width={16}
    height={16}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M4 12L20 12"
      className="origin-center -translate-y-[7px] transition-all duration-300 ease-[cubic-bezier(.5,.85,.25,1.1)] group-aria-expanded:translate-x-0 group-aria-expanded:translate-y-0 group-aria-expanded:rotate-[315deg]"
    />
    <path
      d="M4 12H20"
      className="origin-center transition-all duration-300 ease-[cubic-bezier(.5,.85,.25,1.8)] group-aria-expanded:rotate-45"
    />
    <path
      d="M4 12H20"
      className="origin-center translate-y-[7px] transition-all duration-300 ease-[cubic-bezier(.5,.85,.25,1.1)] group-aria-expanded:translate-y-0 group-aria-expanded:rotate-[135deg]"
    />
  </svg>
);

// Types
export interface Navbar01NavLink {
  href: string;
  label: string;
  active?: boolean;
}

export interface NavbarUser {
  name: string;
  email: string;
  avatar?: string;
}

export interface Navbar01Props extends React.HTMLAttributes<HTMLElement> {
  logo?: React.ReactNode;
  logoHref?: string;
  navigationLinks: Navbar01NavLink[];
  signInText?: string;
  signInHref?: string;
  ctaText?: string;
  ctaHref?: string;
  onSignInClick?: () => void;
  onCtaClick?: () => void;
  isAuthenticated?: boolean;
  user?: NavbarUser;
  onLogout?: () => void;
}


export const Navbar01 = React.forwardRef<HTMLElement, Navbar01Props>(
  (
    {
      className,
      logo = <Logo />,
      logoHref = '/',
      navigationLinks: navLinks,
      signInText = 'Sign In',
      signInHref = '#signin',
      ctaText = 'Get Started',
      ctaHref = '#get-started',
      onSignInClick,
      onCtaClick,
      isAuthenticated,
      user,
      onLogout,
      ...props
    },
    ref
  ) => {
    const [isMobile, setIsMobile] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
    const containerRef = useRef<HTMLElement>(null);
    const navigate = useNavigate();
    const { signOut, user: authUser } = useAuth();

    // Core app data (including notifications) and mutations
    const { data: appData } = useCoreData();
    const { update: updateNotification } = useNotificationMutations();

    /**
     * Adapter type for displaying notifications in the UI.
     * We keep the minimal `BaseNotification` shape for the card
     * and attach the original row so you can extend behavior later.
     */
    type NavbarNotification = BaseNotification & {
      original: import('@/types/generated-types.extended').Notification;
    };

    const notifications: NavbarNotification[] =
      appData?.notifications.map((notification) => ({
        id: notification.id,
        title: notification.title,
        message: notification.message,
        read: notification.read ?? false,
        original: notification,
      })) ?? [];

    // Calculate unread notifications from the adapted list
    const unreadCount = notifications.filter((n) => !n.read).length;


    const shouldShowAuthenticatedState = isAuthenticated ?? Boolean(user);

    // Notification handlers
    const handleMarkAsRead = async (notification: NavbarNotification) => {
      try {
        await updateNotification.mutateAsync({
          id: notification.id,
          updates: { read: true, read_at: new Date().toISOString() }
        });
      } catch (error) {
        console.error('[Navbar] Error marking notification as read:', error);
      }
    };

    const handleMarkAllAsRead = async () => {
      const unreadNotifications = notifications.filter((n) => !n.read);
      if (unreadNotifications.length === 0) return;

      try {
        await Promise.all(
          unreadNotifications.map(({ original: notification }) =>
            updateNotification.mutateAsync({
              id: notification.id,
              updates: { read: true, read_at: new Date().toISOString() }
            })
          )
        );
      } catch (error) {
        console.error('[Navbar] Error marking all notifications as read:', error);
      }
    };

    const handleLogout = async () => {
      if (isLoggingOut) return;

      setIsLoggingOut(true);
      try {
        await signOut();
        if (onLogout) {
          onLogout();
        } else {
          navigate('/login');
        }
      } catch (error) {
        console.error('[Navbar] Error while logging out:', error);
      } finally {
        setIsLoggingOut(false);
      }
    };

    useEffect(() => {
      const checkWidth = () => {
        if (containerRef.current) {
          const width = containerRef.current.offsetWidth;
          setIsMobile(width < 768); // 768px is md breakpoint
        }
      };

      checkWidth();

      const resizeObserver = new ResizeObserver(checkWidth);
      if (containerRef.current) {
        resizeObserver.observe(containerRef.current);
      }

      return () => {
        resizeObserver.disconnect();
      };
    }, []);

    // Combine refs
    const combinedRef = React.useCallback((node: HTMLElement | null) => {
      containerRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    }, [ref]);

    return (
      <header
        ref={combinedRef}
        className={cn(
          'sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 md:px-6 [&_*]:no-underline',
          className
        )}
        {...props}
      >
        <div className="container mx-auto flex h-16 max-w-screen-2xl items-center justify-between gap-4">
          {/* Left side */}
          <div className="flex items-center gap-2">
            {/* Mobile menu trigger */}
            {isMobile && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    className="group h-9 w-9 hover:bg-accent hover:text-accent-foreground"
                    variant="ghost"
                    size="icon"
                  >
                    <HamburgerIcon />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-48 p-2">
                <NavigationMenu className="max-w-none">
                  <NavigationMenuList className="flex-col items-start gap-1">
                    {navLinks.map((link, index) => (
                      <NavigationMenuItem key={index} className="w-full">
                        <Link
                          to={link.href}
                          className={cn(
                            "flex w-full items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground no-underline",
                            link.active
                              ? "bg-accent text-accent-foreground"
                              : "text-foreground/80"
                          )}
                        >
                          {link.label}
                        </Link>
                      </NavigationMenuItem>
                    ))}
                  </NavigationMenuList>
                </NavigationMenu>
                </PopoverContent>
              </Popover>
            )}
            {/* Main nav */}
            <div className="flex items-center gap-6">
              <Link
                to={logoHref}
                className="flex items-center space-x-2 text-primary hover:text-primary/90 transition-colors"
              >
                <div className="text-2xl">
                  {logo}
                </div>
                <span className="hidden font-bold text-xl sm:inline-block">Trackimmo</span>
              </Link>
              {/* Navigation menu */}
              {!isMobile && (
                <NavigationMenu className="flex">
                <NavigationMenuList className="gap-1">
                  {navLinks.map((link, index) => (
                    <NavigationMenuItem key={index}>
                      <Link
                        to={link.href}
                        className={cn(
                          "group inline-flex h-9 w-max items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50 no-underline",
                          link.active
                            ? "bg-accent text-accent-foreground"
                            : "text-foreground/80 hover:text-foreground"
                        )}
                      >
                        {link.label}
                      </Link>
                    </NavigationMenuItem>
                  ))}
                </NavigationMenuList>
                </NavigationMenu>
              )}
            </div>
          </div>
          {/* Right side */}
          <div className="flex items-center gap-3">
            {shouldShowAuthenticatedState && user ? (
              <>
                <ThemeToggle />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsFeedbackOpen(true)}
                  title="Aide & Feedback"
                >
                  <HelpCircle className="h-4 w-4" />
                  <span className="sr-only">Aide & Feedback</span>
                </Button>
                <FeedbackDialog
                  open={isFeedbackOpen}
                  onOpenChange={setIsFeedbackOpen}
                  userId={authUser?.id || ''}
                  email={authUser?.email || user.email || ''}
                />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <Bell className="h-4 w-4" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs font-medium flex items-center justify-center">
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      )}
                      <span className="sr-only">Notifications</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-80 max-h-96 overflow-y-auto" align="end">
                    <div className="flex items-center justify-between p-3 border-b sticky top-0 bg-background">
                      <h4 className="font-semibold text-sm">Notifications</h4>
                      {unreadCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={handleMarkAllAsRead}
                          disabled={updateNotification.isPending}
                        >
                          {updateNotification.isPending ? 'Marquage...' : 'Tout marquer'}
                        </Button>
                      )}
                    </div>
                    {notifications.length > 0 ? (
                      <div className="p-2 space-y-1">
                        {notifications.map((notification) => (
                          <NotificationCard
                            key={notification.id}
                            notification={notification}
                            onMarkAsRead={handleMarkAsRead}
                            isMarkingRead={updateNotification.isPending}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-muted-foreground">
                        <Bell className="h-6 w-6 mx-auto mb-2 opacity-50" />
                        <p className="text-xs">Aucune notification</p>
                      </div>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>
                          {user.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">{user.name}</p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/settings">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Paramètres</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} disabled={isLoggingOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>{isLoggingOut ? 'Déconnexion…' : 'Log out'}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-sm font-medium hover:bg-accent hover:text-accent-foreground"
                  onClick={() => {
                    if (onSignInClick) {
                      onSignInClick();
                    } else {
                      navigate(signInHref);
                    }
                  }}
                >
                  {signInText}
                </Button>
                <Button
                  size="sm"
                  className="text-sm font-medium px-4 h-9 rounded-md shadow-sm"
                  onClick={() => {
                    if (onCtaClick) {
                      onCtaClick();
                    } else {
                      navigate(ctaHref);
                    }
                  }}
                >
                  {ctaText}
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
    );
  }
);

Navbar01.displayName = 'Navbar01';

export { Logo, HamburgerIcon };