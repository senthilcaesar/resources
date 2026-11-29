import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Copy,
  Check,
  ExternalLink,
  Star,
  Code2,
  Terminal,
  Layers,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import {
  RESOURCES,
  CATEGORY_STYLES,
  CATEGORY_ICONS,
} from '../data/resources';

// Same category order as the sidebar: first appearance in the full dataset
const CATEGORY_ORDER = [...new Set(RESOURCES.map((r) => r.category))];
import Highlight from './Highlight';

const formatUrlParts = (rawUrl) => {
  try {
    const parsed = new URL(rawUrl);
    const hostname = parsed.hostname.replace(/^www\./, '');
    const path = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    return {
      hostname,
      path: path === '/' ? '' : path,
    };
  } catch {
    return {
      hostname: rawUrl,
      path: '',
    };
  }
};

const BentoCard = React.forwardRef(function BentoCard({
  resource,
  onCopy,
  copiedId,
  onSelectResource,
  isBookmarked,
  onToggleBookmark,
  onTagClick,
  playClick,
  searchQuery,
}, ref) {
  const isCopied = copiedId === resource.name;
  const isPinned = isBookmarked(resource.name);
  const formattedUrl = formatUrlParts(resource.url);
  const categoryStyle =
    CATEGORY_STYLES[resource.category] || CATEGORY_STYLES.Default;

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const categoryVars = {
    '--category-color': categoryStyle.color,
    '--category-bg': categoryStyle.bg,
    '--category-border': categoryStyle.border,
  };

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.25 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className='bento-card'
      style={categoryVars}
    >
      {/* Interactive Cursor Spotlight Glow */}
      {isHovered && (
        <div
          className='bento-spotlight'
          style={{
            left: `${mousePos.x}px`,
            top: `${mousePos.y}px`,
          }}
        />
      )}

      {/* Top Card Bar */}
      <div className='bento-card-top'>
        <div className='flex items-center gap-2'>
          <span className='bento-category-pill'>{resource.category}</span>
        </div>

        <div className='bento-card-quick-actions'>
          <button
            type='button'
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(resource.name);
              if (playClick) playClick();
            }}
            className={`bento-icon-btn ${isPinned ? 'is-bookmarked' : ''}`}
            title={isPinned ? 'Remove Bookmark' : 'Bookmark this Resource'}
          >
            <Star
              size={16}
              className={isPinned ? 'fill-amber-400 text-amber-400' : ''}
            />
          </button>
        </div>
      </div>

      {/* Resource Title & Summary */}
      <div
        className='bento-card-body'
        onClick={() => onSelectResource(resource)}
      >
        <h3 className='bento-card-title'>
          <span>
            <Highlight text={resource.name} query={searchQuery} />
          </span>
          <ArrowUpRight size={16} className='bento-title-arrow' />
        </h3>
        <p className='bento-card-desc'>
          <Highlight text={resource.description} query={searchQuery} />
        </p>
      </div>

      {/* Tags & Code Snippet Indicator */}
      <div className='bento-card-tags'>
        {resource.snippet && (
          <span
            className='bento-feature-badge'
            title='Has copyable code snippet'
          >
            <Code2 size={12} />
            <span>Code</span>
          </span>
        )}
        {resource.installation && (
          <span
            className='bento-feature-badge terminal'
            title='Has CLI installation'
          >
            <Terminal size={12} />
            <span>CLI</span>
          </span>
        )}
        {resource.tags?.slice(0, 3).map((tag) => (
          <button
            key={tag}
            type='button'
            onClick={(e) => {
              e.stopPropagation();
              onTagClick?.(tag);
            }}
            className='bento-tag-pill'
          >
            #{tag}
          </button>
        ))}
      </div>

      {/* Footer / URL Bar & Copy */}
      <div className='bento-card-footer'>
        <a
          href={resource.url}
          target='_blank'
          rel='noopener noreferrer'
          className='bento-url-link'
          title={resource.url}
          onClick={(e) => e.stopPropagation()}
        >
          <span className='bento-url-host'>{formattedUrl.hostname}</span>
          {formattedUrl.path && (
            <span className='bento-url-path'>{formattedUrl.path}</span>
          )}
        </a>

        <div className='bento-footer-action-group'>
          <button
            type='button'
            onClick={(e) => {
              e.stopPropagation();
              onCopy(resource.snippet || resource.url, resource.name);
            }}
            className={`bento-footer-action-btn ${isCopied ? 'is-copied' : ''}`}
            title='Copy URL or Code'
          >
            {isCopied ? (
              <Check size={14} className='text-emerald-400' />
            ) : (
              <Copy size={14} />
            )}
          </button>

          <a
            href={resource.url}
            target='_blank'
            rel='noopener noreferrer'
            className='bento-footer-action-btn primary'
            title='Open Link in New Tab'
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </motion.article>
  );
});

export default function BentoView({
  resources,
  onSelectResource,
  isBookmarked,
  onToggleBookmark,
  onTagClick,
  playClick,
  playSuccess,
  searchQuery,
}) {
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    if (playSuccess) playSuccess();
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Group into category sections, always in sidebar order
  const sections = useMemo(() => {
    const groups = new Map();
    resources.forEach((r) => {
      if (!groups.has(r.category)) groups.set(r.category, []);
      groups.get(r.category).push(r);
    });
    return [...groups.entries()].sort(
      ([a], [b]) => CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b),
    );
  }, [resources]);

  return (
    <div className='bento-sections'>
      {sections.map(([category, items]) => {
        const style = CATEGORY_STYLES[category] || CATEGORY_STYLES.Default;
        const iconName = CATEGORY_ICONS[category] || CATEGORY_ICONS.Default;
        const Icon = LucideIcons[iconName] || LucideIcons.Folder;
        return (
          <section
            key={category}
            className='bento-section'
            style={{
              '--category-color': style.color,
              '--category-bg': style.bg,
              '--category-border': style.border,
            }}
          >
            <h2 className='bento-section-header'>
              <span className='bento-section-icon'>
                <Icon size={16} />
              </span>
              <span className='bento-section-title'>{category}</span>
              <span className='bento-section-count'>{items.length}</span>
            </h2>
            <div className='bento-grid-layout'>
              <AnimatePresence mode='popLayout'>
                {items.map((resource) => (
                  <BentoCard
                    key={resource.name}
                    resource={resource}
                    onCopy={handleCopy}
                    copiedId={copiedId}
                    onSelectResource={onSelectResource}
                    isBookmarked={isBookmarked}
                    onToggleBookmark={onToggleBookmark}
                    onTagClick={onTagClick}
                    playClick={playClick}
                    searchQuery={searchQuery}
                  />
                ))}
              </AnimatePresence>
            </div>
          </section>
        );
      })}
    </div>
  );
}
