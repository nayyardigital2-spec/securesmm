import React from 'react';
import {
  Sparkles,
  Heart,
  Users,
  Eye,
  MessageSquare,
} from 'lucide-react';
import {
  TikTokColorIcon,
  SpotifyIcon,
  TwitterXIcon,
  InstagramIcon,
  YouTubeIcon,
  TelegramIcon,
  FacebookIcon,
  WhatsAppIcon,
  SnapchatIcon,
  DiscordIcon,
  LinkedInIcon,
  ThreadsIcon,
  TwitchIcon
} from './BrandIcons';

interface ServiceCategoryIconProps {
  name?: string;
  icon?: string | null;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
}

export const ServiceCategoryIcon: React.FC<ServiceCategoryIconProps> = ({
  name = '',
  icon,
  className = '',
  size = 'md',
}) => {
  // If a custom image URL is provided
  if (icon && (icon.startsWith('http://') || icon.startsWith('https://'))) {
    return (
      <div className="relative flex items-center justify-center shrink-0">
        <img
          src={icon}
          alt=""
          loading="lazy"
          className={`object-contain rounded-md ${
            size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-7 h-7' : 'w-5 h-5'
          }`}
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  // If custom emoji is provided
  if (icon && icon.trim().length <= 2) {
    return (
      <span className="text-base leading-none select-none inline-block shrink-0">
        {icon.trim()}
      </span>
    );
  }

  const text = (name || icon || '').toLowerCase();

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  if (text.includes('tiktok') || text.includes('tik tok')) {
    return (
      <div className={`flex items-center justify-center shrink-0 ${className}`}>
        <TikTokColorIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('instagram') || text.includes('ig ') || text.includes('insta')) {
    return (
      <div className={`flex items-center justify-center text-[#E1306C] shrink-0 ${className}`}>
        <InstagramIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('youtube') || text.includes('yt ') || text.includes('subscribe')) {
    return (
      <div className={`flex items-center justify-center text-[#FF0000] shrink-0 ${className}`}>
        <YouTubeIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('telegram') || text.includes('tg ') || text.includes('channel')) {
    return (
      <div className={`flex items-center justify-center text-[#229ED9] shrink-0 ${className}`}>
        <TelegramIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('facebook') || text.includes('fb ')) {
    return (
      <div className={`flex items-center justify-center text-[#1877F2] shrink-0 ${className}`}>
        <FacebookIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('spotify') || text.includes('podcast') || text.includes('music')) {
    return (
      <div className={`flex items-center justify-center text-[#1DB954] shrink-0 ${className}`}>
        <SpotifyIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('twitter') || text.includes('thread') || text.includes(' x ') || text.includes('𝕏')) {
    return (
      <div className={`flex items-center justify-center text-gray-900 dark:text-white shrink-0 ${className}`}>
        <TwitterXIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('whatsapp')) {
    return (
      <div className={`flex items-center justify-center text-[#25D366] shrink-0 ${className}`}>
        <WhatsAppIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('snapchat')) {
    return (
      <div className={`flex items-center justify-center text-[#FFFC00] shrink-0 ${className}`}>
        <SnapchatIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('discord')) {
    return (
      <div className={`flex items-center justify-center text-[#5865F2] shrink-0 ${className}`}>
        <DiscordIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('linkedin')) {
    return (
      <div className={`flex items-center justify-center text-[#0A66C2] shrink-0 ${className}`}>
        <LinkedInIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('threads')) {
    return (
      <div className={`flex items-center justify-center text-gray-900 dark:text-white shrink-0 ${className}`}>
        <ThreadsIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('twitch')) {
    return (
      <div className={`flex items-center justify-center text-[#9146FF] shrink-0 ${className}`}>
        <TwitchIcon className={iconSizes[size]} />
      </div>
    );
  }

  if (text.includes('follower') || text.includes('subscriber') || text.includes('member')) {
    return (
      <div className={`flex items-center justify-center text-purple-400 shrink-0 ${className}`}>
        <Users className={`${iconSizes[size]} stroke-[2.3]`} />
      </div>
    );
  }

  if (text.includes('like') || text.includes('heart') || text.includes('react')) {
    return (
      <div className={`flex items-center justify-center text-rose-500 shrink-0 ${className}`}>
        <Heart className={`${iconSizes[size]} stroke-[2.3] fill-rose-500/20`} />
      </div>
    );
  }

  if (text.includes('view') || text.includes('watch') || text.includes('impression')) {
    return (
      <div className={`flex items-center justify-center text-teal-400 shrink-0 ${className}`}>
        <Eye className={`${iconSizes[size]} stroke-[2.3]`} />
      </div>
    );
  }

  if (text.includes('comment') || text.includes('review')) {
    return (
      <div className={`flex items-center justify-center text-amber-400 shrink-0 ${className}`}>
        <MessageSquare className={`${iconSizes[size]} stroke-[2.3]`} />
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center text-amber-400 shrink-0 ${className}`}>
      <Sparkles className={`${iconSizes[size]} stroke-[2.3]`} />
    </div>
  );
};
