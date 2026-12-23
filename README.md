# Paper Importer for Inkdrop

Turn an arXiv paper into a Markdown research note in Inkdrop.

## Install from source

In Inkdrop 6.x (6.4.0 or later), enable **Preferences → General → Development Mode**. From the cloned repository, run:

```sh
npm ci
npm run build
ipm link --dev
```

Reload Inkdrop to load the plugin.

## Import a paper

1. Choose **Plugins → Paper Importer → Import from arXiv**, or press **Alt+Shift+P** or **Ctrl+Alt+P**.
2. Enter an arXiv ID (e.g. `1703.06870` or `1703.06870v2`) or an arXiv abstract or PDF URL.
3. Select a notebook and click **Import**.

The plugin fetches the metadata from arXiv, saves a note titled after the paper, and opens it. The note includes the authors, publication date, abstract, links to the paper and PDF, and sections for your research notes.

## Customize the shortcut

In **Preferences → Keybindings**, click **your keymap file** to open `keymap.json`. Add a shortcut for `paper-importer:import` under `"body"`. For example, to use **Ctrl+Alt+I**:

```json
{
  "body": {
    "ctrl-alt-i": "paper-importer:import"
  }
}
```

If `"body"` already exists, add the binding to that section. Both defaults stay active unless you disable them; for example, add `"alt-shift-p": "unset!"` under `"body"` to disable **Alt+Shift+P**.

## Credit

Inspired by [Obsidian Paper Importer](https://github.com/chenzhekl/obsidian_paper_importer) by [chenzhekl](https://github.com/chenzhekl).
