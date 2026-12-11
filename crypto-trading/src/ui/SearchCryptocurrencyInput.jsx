import { Search } from "lucide-react";
import { cn } from "../lib/cn";
import { inputClasses } from "./Field";

function SearchCryptocurrencyInput({ id = "market-search", value, onChangeValue, className }) {
  return (
    <div className={cn("relative", className)}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChangeValue(e.target.value)}
        placeholder="Search coins"
        aria-label="Search coins"
        autoComplete="off"
        className={cn(inputClasses, "h-9 pl-9")}
      />
    </div>
  );
}

export default SearchCryptocurrencyInput;
