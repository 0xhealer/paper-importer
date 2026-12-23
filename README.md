# inkdrop-paperimporter

Import arXiv metadata and abstracts as structured Markdown research notes.

## How to install

See [the documentation](https://docs.inkdrop.app/manual/extend-inkdrop-with-plugins) for more detail.

```sh
ipm install inkdrop-paperimporter
```

## How to use

Choose **Plugins → Paper Importer → Import from arXiv** or press **Ctrl+Alt+P**
(`paper-importer:import`). Enter an arXiv ID or paper URL, select a notebook,
and choose **Import**. The new note opens with links to the paper and PDF.

## Development

```sh
npm install
npm run dev     # rebuild on change
npm run build   # production build into lib/
ipm link --dev  # symlink into Inkdrop's dev packages, loaded when `core.devMode` is on
```
