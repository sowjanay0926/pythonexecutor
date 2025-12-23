export const TEMPLATES = [
  {
    id: "hello-data",
    name: "Hello Data",
    description: "Read a CSV file and print basic statistics.",
    entryFile: "main.py",
    tags: ["csv", "analysis"],
    files: [
      {
        id: "main.py",
        path: "main.py",
        type: "file",
        encoding: "utf-8",
        content:
          "import csv\n"
          + "with open('data/sample.csv', 'r') as handle:\n"
          + "    rows = list(csv.DictReader(handle))\n"
          + "print('rows:', len(rows))\n"
          + "scores = [int(row['score']) for row in rows]\n"
          + "print('min:', min(scores))\n"
          + "print('max:', max(scores))\n"
          + "print('avg:', sum(scores) / len(scores))\n",
      },
      {
        id: "data",
        path: "data",
        type: "folder",
      },
      {
        id: "data/sample.csv",
        path: "data/sample.csv",
        type: "file",
        encoding: "utf-8",
        content: "name,score\nAsha,78\nNikhil,88\nRita,92\n",
      },
    ],
  },
  {
    id: "json-report",
    name: "JSON Report",
    description: "Load a JSON file and build a summary report.",
    entryFile: "main.py",
    tags: ["json", "report"],
    files: [
      {
        id: "main.py",
        path: "main.py",
        type: "file",
        encoding: "utf-8",
        content:
          "import json\n"
          + "with open('data/report.json', 'r') as handle:\n"
          + "    payload = json.load(handle)\n"
          + "items = payload['items']\n"
          + "total = sum(item['value'] for item in items)\n"
          + "print('items:', len(items))\n"
          + "print('total:', total)\n",
      },
      {
        id: "data",
        path: "data",
        type: "folder",
      },
      {
        id: "data/report.json",
        path: "data/report.json",
        type: "file",
        encoding: "utf-8",
        content:
          "{\n"
          + "  \"items\": [\n"
          + "    {\"name\": \"alpha\", \"value\": 12},\n"
          + "    {\"name\": \"beta\", \"value\": 8},\n"
          + "    {\"name\": \"gamma\", \"value\": 15}\n"
          + "  ]\n"
          + "}\n",
      },
    ],
  },
  {
    id: "multi-file",
    name: "Multi-file Package",
    description: "Use modules across folders with a shared helper.",
    entryFile: "main.py",
    tags: ["packages", "modules"],
    files: [
      {
        id: "main.py",
        path: "main.py",
        type: "file",
        encoding: "utf-8",
        content:
          "from src.utils import greet\n"
          + "print(greet('PyFlow'))\n",
      },
      {
        id: "src",
        path: "src",
        type: "folder",
      },
      {
        id: "src/utils.py",
        path: "src/utils.py",
        type: "file",
        encoding: "utf-8",
        content:
          "def greet(name):\n"
          + "    return f'Hello, {name}!'\n",
      },
    ],
  },
];
