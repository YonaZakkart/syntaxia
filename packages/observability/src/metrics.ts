export type MetricLabels = Record<
  string,
  string | number | boolean | undefined
>;

export const DEFAULT_HISTOGRAM_BUCKETS = [
  5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10_000,
];

function escapeHelp(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n');
}

function escapeLabel(value: string | number | boolean): string {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n');
}

function normalizeLabels(
  labelNames: string[],
  labels: MetricLabels
): MetricLabels {
  return Object.fromEntries(
    labelNames.map((name) => [name, labels[name] ?? ''])
  );
}

function seriesKey(labels: MetricLabels): string {
  return Object.entries(labels)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, value]) => `${name}=${String(value)}`)
    .join(',');
}

function renderLabels(labels: MetricLabels, extra: MetricLabels = {}): string {
  const entries = Object.entries({ ...labels, ...extra }).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  if (entries.length === 0) return '';

  return `{${entries
    .map(([name, value]) => `${name}="${escapeLabel(value ?? '')}"`)
    .join(',')}}`;
}

abstract class Metric {
  protected series = new Map<string, { labels: MetricLabels; value: number }>();

  constructor(
    readonly name: string,
    readonly help: string,
    readonly type: 'counter' | 'gauge' | 'histogram',
    readonly labelNames: string[]
  ) {}

  protected labelsFor(labels: MetricLabels): MetricLabels {
    return normalizeLabels(this.labelNames, labels);
  }

  protected header(): string {
    return `# HELP ${this.name} ${escapeHelp(this.help)}\n# TYPE ${this.name} ${this.type}`;
  }

  abstract render(): string;
}

export class Counter extends Metric {
  constructor(name: string, help: string, labelNames: string[] = []) {
    super(name, help, 'counter', labelNames);
  }

  inc(labels: MetricLabels = {}, value = 1): void {
    const normalized = this.labelsFor(labels);
    const key = seriesKey(normalized);
    const current = this.series.get(key) ?? { labels: normalized, value: 0 };
    current.value += value;
    this.series.set(key, current);
  }

  render(): string {
    const lines = [this.header()];

    for (const { labels, value } of this.series.values()) {
      lines.push(`${this.name}${renderLabels(labels)} ${value}`);
    }

    return lines.join('\n');
  }
}

export class Gauge extends Metric {
  constructor(name: string, help: string, labelNames: string[] = []) {
    super(name, help, 'gauge', labelNames);
  }

  set(value: number, labels: MetricLabels = {}): void {
    const normalized = this.labelsFor(labels);
    this.series.set(seriesKey(normalized), {
      labels: normalized,
      value,
    });
  }

  inc(labels: MetricLabels = {}, value = 1): void {
    const normalized = this.labelsFor(labels);
    const key = seriesKey(normalized);
    const current = this.series.get(key) ?? { labels: normalized, value: 0 };
    current.value += value;
    this.series.set(key, current);
  }

  render(): string {
    const lines = [this.header()];

    for (const { labels, value } of this.series.values()) {
      lines.push(`${this.name}${renderLabels(labels)} ${value}`);
    }

    return lines.join('\n');
  }
}

interface HistogramSeries {
  labels: MetricLabels;
  buckets: number[];
  sum: number;
  count: number;
}

export class Histogram extends Metric {
  private histogramSeries = new Map<string, HistogramSeries>();

  constructor(
    name: string,
    help: string,
    labelNames: string[] = [],
    readonly buckets = DEFAULT_HISTOGRAM_BUCKETS
  ) {
    super(name, help, 'histogram', labelNames);
  }

  observe(value: number, labels: MetricLabels = {}): void {
    const normalized = this.labelsFor(labels);
    const key = seriesKey(normalized);
    const current = this.histogramSeries.get(key) ?? {
      labels: normalized,
      buckets: this.buckets.map(() => 0),
      sum: 0,
      count: 0,
    };

    current.sum += value;
    current.count += 1;
    for (let index = 0; index < this.buckets.length; index += 1) {
      if (value <= this.buckets[index]) current.buckets[index] += 1;
    }
    this.histogramSeries.set(key, current);
  }

  render(): string {
    const lines = [this.header()];

    for (const series of this.histogramSeries.values()) {
      for (let index = 0; index < this.buckets.length; index += 1) {
        lines.push(
          `${this.name}_bucket${renderLabels(series.labels, {
            le: this.buckets[index],
          })} ${series.buckets[index]}`
        );
      }
      lines.push(
        `${this.name}_bucket${renderLabels(series.labels, { le: '+Inf' })} ${series.count}`
      );
      lines.push(
        `${this.name}_sum${renderLabels(series.labels)} ${series.sum}`
      );
      lines.push(
        `${this.name}_count${renderLabels(series.labels)} ${series.count}`
      );
    }

    return lines.join('\n');
  }
}

export class MetricsRegistry {
  private metrics = new Map<string, Metric>();

  private register<T extends Metric>(metric: T): T {
    if (this.metrics.has(metric.name)) {
      throw new Error(`Metric already registered: ${metric.name}`);
    }
    this.metrics.set(metric.name, metric);
    return metric;
  }

  counter(name: string, help: string, labelNames: string[] = []): Counter {
    return this.register(new Counter(name, help, labelNames));
  }

  gauge(name: string, help: string, labelNames: string[] = []): Gauge {
    return this.register(new Gauge(name, help, labelNames));
  }

  histogram(
    name: string,
    help: string,
    labelNames: string[] = [],
    buckets = DEFAULT_HISTOGRAM_BUCKETS
  ): Histogram {
    return this.register(new Histogram(name, help, labelNames, buckets));
  }

  render(): string {
    return `${[...this.metrics.values()].map((metric) => metric.render()).join('\n')}\n`;
  }

  reset(): void {
    this.metrics.clear();
  }
}

export function createMetricsRegistry(): MetricsRegistry {
  return new MetricsRegistry();
}
