# SELFAURA knowledge library

The knowledge base is stored in this repository as static JSON. It is served by GitHub Pages and can be bundled into the Android APK. No R2 bucket or paid database is required.

## Catalog format

`catalog.json` contains an `entries` array. Each entry should have a stable `id`, `title`, `category`, `summary`, `tags`, `content`, `source`, and `license` fields. Large collections should be split into topic shards under `library/topics/`, with a small index kept in `catalog.json` so the app can load only the needed topic.

Only curated, attributable material should be added. Do not fill the database with fabricated facts or duplicate placeholder records.
