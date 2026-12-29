import type { ComponentChildren } from 'preact';

export type PageHeaderProps = {
  title: ComponentChildren;
  /** One or two sentences under the title: what the page shows, or what is special about it. */
  text?: ComponentChildren;
  /** Buttons at the end of the title row, for the whole page. */
  actions?: ComponentChildren;
  /** 2 for a titled section inside its own card. */
  level?: 1 | 2;
};

/** The title row of a page. It is as high without buttons as with them, so the title stays put from page to page. */
export function PageHeader({ title, text, actions, level = 1 }: PageHeaderProps) {
  const Heading = `h${level}` as const;
  return (
    <div class="page-header">
      <div>
        <Heading>{title}</Heading>
        {actions && <div class="end">{actions}</div>}
      </div>
      {text && <p>{text}</p>}
    </div>
  );
}
