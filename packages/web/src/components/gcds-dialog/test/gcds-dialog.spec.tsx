import { newSpecPage } from '@stencil/core/testing';
import { GcdsDialog } from '../gcds-dialog';

describe('gcds-dialog', () => {
  it('renders the title, body and footer', async () => {
    const page = await newSpecPage({
      components: [GcdsDialog],
      html: `<gcds-dialog dialog-title="Title">
        <p slot="body">Content body</p>
        <button slot="footer">Primary</button>
      </gcds-dialog>`,
    });
    const shadow = page.root.shadowRoot;
    const dialog = shadow.querySelector('dialog');
    const heading = shadow.querySelector('.dialog__heading');

    expect(dialog).toHaveClass('gcds-dialog');
    expect(dialog).toHaveClass('dialog--md');
    expect(heading.tagName).toBe('GCDS-HEADING');
    expect(heading.getAttribute('tag')).toBe('h2');
    expect(heading.textContent.trim()).toBe('Title');
    expect(
      shadow.querySelector('.dialog__body slot[name="body"]'),
    ).not.toBeNull();
    expect(
      shadow.querySelector('.dialog__footer slot[name="footer"]'),
    ).not.toBeNull();
    expect(dialog.getAttribute('aria-labelledby')).toBe(heading.id);
    expect(
      shadow.querySelector('.dialog__close').getAttribute('aria-label'),
    ).toBe('Close dialog');
    expect(shadow.querySelector('.dialog__footer').hasAttribute('hidden')).toBe(
      false,
    );
  });

  it('renders french close label', async () => {
    const page = await newSpecPage({
      components: [GcdsDialog],
      html: `<gcds-dialog lang="fr" dialog-title="Titre"><p slot="body">Contenu</p></gcds-dialog>`,
    });
    expect(
      page.root.shadowRoot
        .querySelector('.dialog__close')
        .getAttribute('aria-label'),
    ).toBe('Fermer la boîte de dialogue');
  });

  it('hides the footer when no footer content is passed', async () => {
    const page = await newSpecPage({
      components: [GcdsDialog],
      html: `<gcds-dialog dialog-title="Title"><p slot="body">Content</p></gcds-dialog>`,
    });
    expect(
      page.root.shadowRoot
        .querySelector('.dialog__footer')
        .hasAttribute('hidden'),
    ).toBe(true);
  });

  it('logs an error and does not render when the dialog title is missing', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const page = await newSpecPage({
      components: [GcdsDialog],
      html: `<gcds-dialog><p slot="body">Content</p></gcds-dialog>`,
    });
    expect(spy).toHaveBeenCalled();
    expect(page.root.shadowRoot.querySelector('dialog')).toBeNull();
    spy.mockRestore();
  });

  ['sm', 'md', 'lg'].forEach(size => {
    it(`renders size ${size}`, async () => {
      const page = await newSpecPage({
        components: [GcdsDialog],
        html: `<gcds-dialog size="${size}" dialog-title="Title"></gcds-dialog>`,
      });
      expect(page.root.shadowRoot.querySelector('dialog')).toHaveClass(
        `dialog--${size}`,
      );
    });
  });

  it('falls back to md for an invalid size', async () => {
    const page = await newSpecPage({
      components: [GcdsDialog],
      html: `<gcds-dialog size="xl" dialog-title="Title"></gcds-dialog>`,
    });
    expect(page.root.shadowRoot.querySelector('dialog')).toHaveClass(
      'dialog--md',
    );
  });

  it('uses the centered layout by default', async () => {
    const page = await newSpecPage({
      components: [GcdsDialog],
      html: `<gcds-dialog dialog-title="Title"></gcds-dialog>`,
    });
    expect(page.root.shadowRoot.querySelector('dialog')).toHaveClass(
      'dialog--layout-centered',
    );
  });

  ['sheet', 'full'].forEach(layout => {
    it(`renders layout ${layout}`, async () => {
      const page = await newSpecPage({
        components: [GcdsDialog],
        html: `<gcds-dialog layout="${layout}" dialog-title="Title"></gcds-dialog>`,
      });
      expect(page.root.shadowRoot.querySelector('dialog')).toHaveClass(
        `dialog--layout-${layout}`,
      );
    });
  });

  it('falls back to centered for an invalid layout', async () => {
    const page = await newSpecPage({
      components: [GcdsDialog],
      html: `<gcds-dialog layout="drawer" dialog-title="Title"></gcds-dialog>`,
    });
    expect(page.root.shadowRoot.querySelector('dialog')).toHaveClass(
      'dialog--layout-centered',
    );
  });
});
