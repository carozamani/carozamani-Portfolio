import Image from 'next/image';
import styles from './ProseSections.module.css';

const HEADING_PREFIX = '## ';
/** A line that is only `![description](/path/to/picture.webp)` is shown as a picture. */
const IMAGE_LINE = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;

type ProseSectionsProps = {
  paragraphs: string[];
  className?: string;
};

/**
 * Renders plain body paragraphs; lines starting with `## ` become section headings for the ruler, and
 * lines written as `![description](src)` become pictures.
 */
export function ProseSections({ paragraphs, className }: ProseSectionsProps) {
  return (
    <div className={`${styles.body} ${className ?? ''}`.trim()}>
      {paragraphs.map((paragraph, index) => {
        if (paragraph.startsWith(HEADING_PREFIX)) {
          const label = paragraph.slice(HEADING_PREFIX.length).trim();
          return (
            <h2 key={`h-${index}-${label}`} className={styles.heading}>
              {label}
            </h2>
          );
        }

        const picture = IMAGE_LINE.exec(paragraph.trim());
        if (picture) {
          const [, alt, src] = picture;
          return (
            <figure key={`i-${index}-${src}`} className={styles.figure}>
              {/* The picture's size is not known up front: it fills the column and keeps its own ratio */}
              <Image
                src={src}
                alt={alt}
                width={0}
                height={0}
                sizes="(max-width: 900px) 100vw, 45rem"
                className={styles.image}
              />
            </figure>
          );
        }

        return <p key={`p-${index}`}>{paragraph}</p>;
      })}
    </div>
  );
}
