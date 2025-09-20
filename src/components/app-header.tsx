'use client';

import Link from 'next/link';
import { Globe, Languages, RotateCcw } from 'lucide-react';
import { BrightPathLogo } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const indianLanguages = [
  { code: 'hi', name: 'हिन्दी' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'te', name: 'తెలుగు' },
  { code: 'mr', name: 'मराठी' },
  { code: 'ta', name: 'தமிழ்' },
  { code: 'gu', name: 'ગુજરાતી' },
];

type AppHeaderProps = {
  showRestart: boolean;
  onRestart: () => void;
};

export function AppHeader({ showRestart, onRestart }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <BrightPathLogo className="h-6 w-6 text-primary" />
          <span className="font-bold sm:inline-block text-lg font-headline">
            BrightPath
          </span>
        </Link>
        <div className="flex flex-1 items-center justify-end gap-2">
          {showRestart && (
             <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={onRestart}>
                    <RotateCcw className="h-5 w-5" />
                    <span className="sr-only">Restart</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Start Over</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Languages className="h-5 w-5" />
                <span className="sr-only">Select Language</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {indianLanguages.map((lang) => (
                <DropdownMenuItem key={lang.code}>
                  {lang.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
