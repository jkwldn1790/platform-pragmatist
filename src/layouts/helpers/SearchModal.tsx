import searchData from "../../../.json/search.json";
import React, { useEffect, useRef, useState } from "react";
import { FiSearch, FiX } from "react-icons/fi";
import SearchResult from "./SearchResult";

export default function SearchModal() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const results = term
    ? searchData.filter(({ frontmatter: post, content }) =>
        [
          post.title,
          post.description,
          ...post.categories,
          ...post.tags,
          content,
        ].some((value) => value?.toLowerCase().includes(term)),
      )
    : [];

  useEffect(() => {
    const open = () => {
      dialog.current?.showModal();
      input.current?.focus();
    };
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        open();
      }
    };
    const trigger = document.querySelector("[data-search-trigger]");
    trigger?.addEventListener("click", open);
    document.addEventListener("keydown", shortcut);
    return () => {
      trigger?.removeEventListener("click", open);
      document.removeEventListener("keydown", shortcut);
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label="Search posts"
      className="search-wrapper"
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
      onKeyDown={(event) => {
        // A populated search input otherwise consumes Escape to clear its value.
        if (event.key === "Escape") {
          event.preventDefault();
          event.currentTarget.close();
          return;
        }
        const links = Array.from(event.currentTarget.querySelectorAll("a"));
        if (event.key === "Enter" && event.target === input.current) {
          links[0]?.click();
        }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const index = links.indexOf(event.target as HTMLAnchorElement);
          const next = index + (event.key === "ArrowDown" ? 1 : -1);
          (links[next] ?? input.current)?.focus();
        }
      }}
    >
      <div className="search-wrapper-header flex items-center gap-2">
        <FiSearch className="absolute left-7" aria-hidden="true" />
        <input
          ref={input}
          className="search-wrapper-header-input min-w-0"
          type="search"
          aria-label="Search posts"
          placeholder="Search posts…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button
          className="icon-button shrink-0"
          aria-label="Close search"
          onClick={() => dialog.current?.close()}
        >
          <FiX />
        </button>
      </div>
      <span role="status" className="sr-only">
        {term && results.length + " results"}
      </span>
      <SearchResult searchResult={results} searchString={term} />
      <div className="search-wrapper-footer">
        <span>↑ ↓ Navigate</span>
        <span>Enter to select</span>
        <span>Esc to close</span>
      </div>
    </dialog>
  );
}
