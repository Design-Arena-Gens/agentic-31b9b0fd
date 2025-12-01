'use client';

import Image from "next/image";
import { FormEvent, useMemo, useRef, useState } from "react";

type Entry = {
  id: string;
  plateNumber: string;
  yukBilan: number;
  yuksiz: number;
  sofVazin: number;
  date: string;
  summa: number;
  checkNumber: string;
};

const initialEntries: Entry[] = [
  {
    id: "1",
    plateNumber: "AA-9012",
    yukBilan: 30000,
    yuksiz: 12000,
    sofVazin: 18000,
    date: "2024-05-21",
    summa: 30000,
    checkNumber: "CHK-301",
  },
  {
    id: "2",
    plateNumber: "BB-4456",
    yukBilan: 40000,
    yuksiz: 15000,
    sofVazin: 25000,
    date: "2024-05-22",
    summa: 40000,
    checkNumber: "CHK-302",
  },
];

const sumOptions = [30000, 40000];

const escapeRegExp = (input: string) =>
  input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default function Home() {
  const [entries, setEntries] = useState<Entry[]>(initialEntries);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState({
    plateNumber: "",
    yukBilan: "",
    yuksiz: "",
    date: new Date().toISOString().slice(0, 10),
    summa: String(sumOptions[0]),
    checkNumber: "",
  });
  const formRef = useRef<HTMLFormElement>(null);

  const computedSofVazin = useMemo(() => {
    const yukBilan = Number(formState.yukBilan) || 0;
    const yuksiz = Number(formState.yuksiz) || 0;
    const diff = yukBilan - yuksiz;
    return diff > 0 ? diff : 0;
  }, [formState.yukBilan, formState.yuksiz]);

  const visibleEntries = useMemo(() => {
    if (!searchTerm.trim()) {
      return entries;
    }
    const needle = searchTerm.trim().toLowerCase();
    return entries.filter((entry) =>
      [
        entry.plateNumber,
        entry.yukBilan,
        entry.yuksiz,
        entry.sofVazin,
        entry.date,
        entry.summa,
        entry.checkNumber,
      ]
        .map(String)
        .some((value) => value.toLowerCase().includes(needle))
    );
  }, [entries, searchTerm]);

  const isSearchActive = searchTerm.trim().length > 0;
  const normalizedSumma =
    formState.summa.trim() === "" ? "" : String(Number(formState.summa));
  const selectedSumOption = sumOptions.includes(Number(normalizedSumma))
    ? normalizedSumma
    : "custom";
  const customSummaValue =
    selectedSumOption === "custom" ? formState.summa : "";

  const handleResetForm = () => {
    setFormState({
      plateNumber: "",
      yukBilan: "",
      yuksiz: "",
      date: new Date().toISOString().slice(0, 10),
      summa: String(sumOptions[0]),
      checkNumber: "",
    });
    setEditingId(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const plateNumber = formState.plateNumber.trim();
    const date = formState.date;
    if (!plateNumber || !date) {
      return;
    }

    const yukBilan = Number(formState.yukBilan) || 0;
    const yuksiz = Number(formState.yuksiz) || 0;
    const sofVazin = computedSofVazin;
    const summa = Number(formState.summa) || 0;
    const checkNumber = formState.checkNumber.trim() || "CHK-" + crypto.randomUUID().slice(-4);

    if (editingId) {
      setEntries((prev) =>
        prev.map((entry) =>
          entry.id === editingId
            ? {
                ...entry,
                plateNumber,
                yukBilan,
                yuksiz,
                sofVazin,
                date,
                summa,
                checkNumber,
              }
            : entry
        )
      );
    } else {
      const newEntry: Entry = {
        id: crypto.randomUUID(),
        plateNumber,
        yukBilan,
        yuksiz,
        sofVazin,
        date,
        summa,
        checkNumber,
      };
      setEntries((prev) => [newEntry, ...prev]);
      setSelectedId(newEntry.id);
    }

    handleResetForm();
  };

  const handleRowSelect = (id: string) => {
    setSelectedId((current) => (current === id ? null : id));
  };

  const startEdit = (id: string) => {
    const entry = entries.find((item) => item.id === id);
    if (!entry) return;
    setEditingId(entry.id);
    setSelectedId(entry.id);
    setFormState({
      plateNumber: entry.plateNumber,
      yukBilan: entry.yukBilan ? String(entry.yukBilan) : "",
      yuksiz: entry.yuksiz ? String(entry.yuksiz) : "",
      date: entry.date,
      summa: entry.summa ? String(entry.summa) : "",
      checkNumber: entry.checkNumber,
    });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const deleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
    if (selectedId === id) {
      setSelectedId(null);
    }
    if (editingId === id) {
      handleResetForm();
    }
  };

  const focusForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    const plateInput = document.getElementById("plateNumber");
    if (plateInput instanceof HTMLInputElement) {
      plateInput.focus();
    }
  };

  const renderHighlighted = (value: string | number) => {
    const text = String(value);
    if (!isSearchActive) {
      return text;
    }
    const escaped = escapeRegExp(searchTerm.trim());
    const regex = new RegExp(`(${escaped})`, "ig");
    const segments = text.split(regex);
    return segments.map((segment, index) =>
      index % 2 === 1 ? (
        <span key={index} className="text-red-600">
          {segment}
        </span>
      ) : (
        <span key={index}>{segment}</span>
      )
    );
  };

  return (
    <div className="min-h-screen bg-black/30 px-4 py-6 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-2xl bg-white/80 p-6 shadow-xl ring-1 ring-white/60 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Image
              src="/camel-logo.svg"
              alt="Camel caravan logo"
              width={72}
              height={48}
              priority
            />
            <div>
              <p className="text-sm uppercase tracking-wider text-amber-700">
                Caravan Weighbridge
              </p>
              <h1 className="text-2xl font-semibold text-amber-900">
                Load Balance Control Center
              </h1>
            </div>
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700 shadow-inner">
                <span className="relative flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-red-600" />
                </span>
                Active Alarm
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-5 w-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 12.79A9 9 0 0 1 12.21 21M12 3a9 9 0 0 0-7.27 14.32l.44.61"
                    />
                  </svg>
                </span>
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search records"
                  className="h-11 w-64 rounded-full border border-white/60 bg-white/90 pl-10 pr-4 text-sm text-slate-700 shadow-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-300"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-sm font-semibold">
              <button
                type="button"
                onClick={focusForm}
                className="rounded-full bg-amber-600 px-4 py-2 text-white shadow hover:bg-amber-500"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => (selectedId ? startEdit(selectedId) : focusForm())}
                className="rounded-full bg-amber-500 px-4 py-2 text-white shadow hover:bg-amber-400"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => selectedId && deleteEntry(selectedId)}
                className="rounded-full bg-rose-500 px-4 py-2 text-white shadow hover:bg-rose-400 disabled:cursor-not-allowed disabled:bg-rose-300"
                disabled={!selectedId}
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-full bg-slate-700 px-4 py-2 text-white shadow hover:bg-slate-600"
              >
                Print
              </button>
              <button
                type="button"
                onClick={() => {
                  setEntries(initialEntries);
                  setSelectedId(null);
                  setSearchTerm("");
                  handleResetForm();
                }}
                className="rounded-full bg-emerald-600 px-4 py-2 text-white shadow hover:bg-emerald-500"
              >
                Reload
              </button>
              <button
                type="button"
                onClick={() => {
                  setEntries(initialEntries);
                  setSelectedId(null);
                  setSearchTerm("");
                }}
                className="rounded-full bg-indigo-600 px-4 py-2 text-white shadow hover:bg-indigo-500"
              >
                Relay
              </button>
            </div>
          </div>
        </header>

        <main className="grid gap-6 lg:grid-cols-[390px_minmax(0,1fr)]">
          <section className="rounded-2xl bg-white/85 p-6 shadow-xl ring-1 ring-white/60">
            <h2 className="text-lg font-semibold text-amber-900">
              Data Entry Fields
            </h2>
            <p className="mb-4 text-sm text-amber-700">
              Sof Vazin updates automatically from the load and empty weights.
            </p>
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="flex flex-col gap-4"
              id="entryForm"
            >
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Plate Number
                <input
                  id="plateNumber"
                  type="text"
                  value={formState.plateNumber}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      plateNumber: event.target.value.toUpperCase(),
                    }))
                  }
                  required
                  className="h-11 rounded-xl border border-white/60 bg-white/90 px-3 text-sm uppercase text-slate-800 shadow-inner outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-300"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Yuk bilan (Kg)
                <input
                  type="number"
                  value={formState.yukBilan}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      yukBilan: event.target.value,
                    }))
                  }
                  min="0"
                  step="100"
                  className="h-11 rounded-xl border border-white/60 bg-white/90 px-3 text-sm text-slate-800 shadow-inner outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-300"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Yuksiz (Kg)
                <input
                  type="number"
                  value={formState.yuksiz}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      yuksiz: event.target.value,
                    }))
                  }
                  min="0"
                  step="100"
                  className="h-11 rounded-xl border border-white/60 bg-white/90 px-3 text-sm text-slate-800 shadow-inner outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-300"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Sof Vazin (Kg)
                <input
                  type="number"
                  value={computedSofVazin}
                  readOnly
                  className="h-11 rounded-xl border border-amber-500/70 bg-amber-50 px-3 text-sm font-semibold text-amber-800 shadow-inner outline-none"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Date
                <input
                  type="date"
                  value={formState.date}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      date: event.target.value,
                    }))
                  }
                  required
                  className="h-11 rounded-xl border border-white/60 bg-white/90 px-3 text-sm text-slate-800 shadow-inner outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-300"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Summa (Price)
                <div className="flex gap-2">
                  <select
                    value={selectedSumOption}
                    onChange={(event) => {
                      const value = event.target.value;
                      setFormState((prev) => ({
                        ...prev,
                        summa: value === "custom" ? "" : value,
                      }));
                    }}
                    className="h-11 w-40 rounded-xl border border-white/60 bg-white/90 px-3 text-sm text-slate-800 shadow-inner outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-300"
                  >
                    {sumOptions.map((option) => (
                      <option key={option} value={String(option)}>
                        {option.toLocaleString()}
                      </option>
                    ))}
                    <option value="custom">Custom</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Custom"
                    value={customSummaValue}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        summa: event.target.value,
                      }))
                    }
                    className="h-11 flex-1 rounded-xl border border-white/60 bg-white/90 px-3 text-sm text-slate-800 shadow-inner outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-300"
                  />
                </div>
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
                Add-on Check Number
                <input
                  type="text"
                  value={formState.checkNumber}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      checkNumber: event.target.value,
                    }))
                  }
                  placeholder="CHK-303"
                  className="h-11 rounded-xl border border-white/60 bg-white/90 px-3 text-sm font-mono uppercase tracking-wide text-slate-800 shadow-inner outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-300"
                />
              </label>

              <div className="mt-2 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-full bg-amber-600 py-3 text-sm font-semibold uppercase tracking-wide text-white shadow-lg shadow-amber-600/40 transition hover:bg-amber-500"
                >
                  {editingId ? "Save Changes" : "Add Entry"}
                </button>
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="rounded-full bg-slate-200 px-5 py-3 text-sm font-semibold uppercase tracking-wide text-slate-700 shadow hover:bg-slate-300"
                >
                  Clear
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-2xl bg-white/85 p-6 shadow-xl ring-1 ring-white/60">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-amber-900">
                Weight Records
              </h2>
              <p className="text-sm text-slate-500">
                {visibleEntries.length} record(s)
              </p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/70 shadow-inner">
              <table className="min-w-full divide-y divide-amber-200 text-sm">
                <thead className="bg-amber-900/90 text-left uppercase tracking-wide text-amber-50">
                  <tr>
                    <th className="px-4 py-3">Plate_Number</th>
                    <th className="px-4 py-3">Yuk_bilan</th>
                    <th className="px-4 py-3">Sana (Date)</th>
                    <th className="px-4 py-3">Yuksiz</th>
                    <th className="px-4 py-3">Sof_Vazin</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Check</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-amber-100 bg-white/90">
                  {visibleEntries.map((entry) => {
                    const isSelected = selectedId === entry.id;
                    const rowClass = [
                      "cursor-pointer transition hover:bg-amber-50",
                      isSelected ? "bg-amber-100" : "",
                      isSearchActive ? "text-red-600" : "text-slate-700",
                    ]
                      .filter(Boolean)
                      .join(" ");
                    return (
                      <tr
                        key={entry.id}
                        className={rowClass}
                        onClick={() => handleRowSelect(entry.id)}
                      >
                        <td className="px-4 py-3 font-semibold uppercase">
                          {renderHighlighted(entry.plateNumber)}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {renderHighlighted(
                            entry.yukBilan.toLocaleString("en-US")
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {renderHighlighted(entry.date)}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {renderHighlighted(
                            entry.yuksiz.toLocaleString("en-US")
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {renderHighlighted(
                            entry.sofVazin.toLocaleString("en-US")
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {renderHighlighted(
                            entry.summa.toLocaleString("en-US")
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono uppercase">
                          {renderHighlighted(entry.checkNumber)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                startEdit(entry.id);
                              }}
                              className="rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold uppercase text-white shadow hover:bg-amber-400"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                deleteEntry(entry.id);
                              }}
                              className="rounded-full bg-rose-500 px-3 py-1 text-xs font-semibold uppercase text-white shadow hover:bg-rose-400"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {visibleEntries.length === 0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-6 text-center text-sm text-slate-500"
                      >
                        No matching results. Adjust your search to view records.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
