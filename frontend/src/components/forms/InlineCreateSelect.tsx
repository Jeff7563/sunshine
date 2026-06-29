import React, { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { BodyText } from "../data-display/Typography";
import { FaChevronDown, FaPlus } from "react-icons/fa6";

export interface SelectOption {
  value: string | number;
  label: string;
}

interface InlineCreateSelectProps {
  label?: string;
  placeholder?: string;
  options: SelectOption[];
  value: string | number | null | undefined | (string | number)[];
  onChange: (value: any) => void;
  onCreate?: (name: string) => Promise<{ id: string | number; name: string }>;
  onTriggerCreate?: (searchTerm: string) => void;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  noCreate?: boolean;
  isMulti?: boolean;
}

const InlineCreateSelect: React.FC<InlineCreateSelectProps> = ({
  label,
  placeholder = "เลือกหรือพิมพ์เพื่อค้นหา...",
  options,
  value,
  onChange,
  onCreate,
  onTriggerCreate,
  required,
  error,
  disabled,
  className = "",
  triggerClassName = "",
  noCreate = false,
  isMulti = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });

  const filteredOptions = useMemo(() => {
    if (!searchTerm) return options;
    return options.filter((opt) =>
      String(opt.label).toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [options, searchTerm]);

  const exactMatch = useMemo(() => {
    return options.find(
      (opt) => String(opt.label).toLowerCase() === searchTerm.toLowerCase(),
    );
  }, [options, searchTerm]);

  const selectedOption = useMemo(() => {
    return options.find((opt) => opt.value === value);
  }, [options, value]);

  const selectedOptions = useMemo(() => {
    if (isMulti) {
      const valArray = Array.isArray(value) ? value : ([] as (string | number)[]);
      return options.filter((opt) => valArray.includes(opt.value));
    }
    return [];
  }, [options, value, isMulti]);

  const updatePosition = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
  };

  const closeDropdown = () => {
    setIsOpen(false);
    setSearchTerm("");
  };

  const openDropdown = () => {
    if (disabled) return;
    updatePosition();
    setIsOpen(true);
  };

  const toggleDropdown = () => {
    if (disabled) return;
    if (isOpen) {
      closeDropdown();
      inputRef.current?.blur();
    } else {
      openDropdown();
      inputRef.current?.focus();
    }
  };

  const inputDisplayValue = useMemo(() => {
    if (isOpen) return searchTerm;
    if (isMulti) {
      return selectedOptions.length > 0
        ? selectedOptions.map((o) => o.label).join(", ")
        : "";
    }
    return selectedOption ? selectedOption.label : "";
  }, [isOpen, searchTerm, isMulti, selectedOptions, selectedOption]);

  useEffect(() => {
    if (isOpen) {
      updatePosition();
      window.addEventListener("scroll", updatePosition, true);
      window.addEventListener("resize", updatePosition);
    }
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  const handleSelect = (val: string | number) => {
    if (isMulti) {
      const currentValues = Array.isArray(value) ? [...value] : ([] as (string | number)[]);
      const isSelected = currentValues.includes(val);
      if (isSelected) {
        onChange(currentValues.filter((v) => v !== val));
      } else {
        onChange([...currentValues, val]);
      }
    } else {
      onChange(val);
      closeDropdown();
    }
  };

  const handleCreate = async () => {
    if (!onCreate || !searchTerm || exactMatch || isCreating) return;

    setIsCreating(true);
    try {
      const newItem = await onCreate(searchTerm);
      if (isMulti) {
        const currentValues = Array.isArray(value) ? [...value] : ([] as (string | number)[]);
        onChange([...currentValues, newItem.id]);
        setSearchTerm("");
      } else {
        onChange(newItem.id);
        closeDropdown();
      }
    } catch (error) {
      console.error("Failed to create item:", error);
    } finally {
      setIsCreating(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        const portal = document.getElementById(
          "inline-select-portal-container",
        );
        if (portal && portal.contains(event.target as Node)) return;
        closeDropdown();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const dropdownMenu = isOpen && (
    <div
      id="inline-select-portal-container"
      style={{
        position: "absolute",
        top: `${dropdownPos.top}px`,
        left: `${dropdownPos.left}px`,
        width: `${dropdownPos.width}px`,
        zIndex: 9999,
      }}
      className="mt-2 bg-white border border-gray-100 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="max-h-[240px] overflow-y-auto">
        {filteredOptions.length > 0 ? (
          filteredOptions.map((opt) => (
            <div
              key={opt.value}
              onClick={() => handleSelect(opt.value)}
              className={`
                px-4 py-2.5 text-sm cursor-pointer transition-colors flex items-center justify-between
                ${
                  (isMulti && Array.isArray(value) && value.includes(opt.value)) || (!isMulti && opt.value === value)
                    ? "bg-primary-50 text-primary-600 font-bold"
                    : "text-gray-700 hover:bg-gray-50"
                }
              `}
            >
              {opt.label}
              {((isMulti && Array.isArray(value) && value.includes(opt.value)) || (!isMulti && opt.value === value)) && (
                <div className="w-1.5 h-1.5 rounded-full bg-primary-500" />
              )}
            </div>
          ))
        ) : !searchTerm ? (
          <div className="px-4 py-8 text-center text-gray-400 text-sm italic">
            ไม่มีข้อมูล
          </div>
        ) : null}

        {!noCreate &&
          (onCreate || onTriggerCreate) && (
            <div
              onClick={() => {
                if (onTriggerCreate) {
                  onTriggerCreate(searchTerm || "");
                  closeDropdown();
                } else {
                  handleCreate();
                }
              }}
              className={`
              px-4 py-3 text-sm cursor-pointer border-t border-gray-50 bg-primary-50/30 hover:bg-primary-50 transition-colors flex items-center gap-3 text-primary-600 font-semibold sticky bottom-0
              ${isCreating ? "opacity-50 pointer-events-none" : ""}
            `}
            >
              <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center shrink-0">
                {isCreating ? (
                  <div className="w-3 h-3 border-2 border-primary-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <FaPlus className="w-3 h-3" />
                )}
              </div>
              <div className="flex flex-col">
                <span>{searchTerm ? `เพิ่มข้อมูลใหม่: "${searchTerm}"` : "เพิ่มข้อมูลใหม่ (Add New)"}</span>
              </div>
            </div>
          )}

        {searchTerm &&
          !exactMatch &&
          (!onCreate || noCreate) &&
          !onTriggerCreate &&
          filteredOptions.length === 0 && (
            <div className="px-4 py-8 text-center text-gray-400 text-sm italic">
              ไม่พบข้อมูลที่ค้นหา
            </div>
          )}
      </div>
    </div>
  );

  return (
    <div className={`flex flex-col gap-1.5 ${className}`} ref={containerRef}>
      {label && (
        <BodyText
          as="label"
          className="text-xs font-medium text-gray-500 uppercase tracking-wide px-0.5"
        >
          {label}
          {required && <span className="text-rose-500 ml-1">*</span>}
        </BodyText>
      )}

      <div className="relative" ref={triggerRef}>
        <div
          className={`
            w-full h-[42px] px-4 rounded-xl border flex items-center gap-2 transition-all
            ${isOpen ? "border-primary-500 ring-2 ring-primary-500/10" : "border-gray-200 hover:border-gray-300"}
            ${disabled ? "bg-gray-50 cursor-not-allowed text-gray-400 border-gray-100" : "bg-white"}
            ${error ? "border-red-300 ring-2 ring-red-500/10" : ""}
            ${triggerClassName}
          `}
        >
          <input
            ref={inputRef}
            type="text"
            disabled={disabled}
            placeholder={placeholder}
            value={inputDisplayValue}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              if (!isOpen) openDropdown();
            }}
            onFocus={() => {
              if (disabled) return;
              if (!isOpen) {
                setSearchTerm(
                  isMulti
                    ? ""
                    : selectedOption
                      ? selectedOption.label
                      : "",
                );
              }
              openDropdown();
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                closeDropdown();
                inputRef.current?.blur();
              } else if (
                e.key === "Enter" &&
                searchTerm &&
                !exactMatch &&
                !noCreate
              ) {
                e.preventDefault();
                if (onTriggerCreate) {
                  onTriggerCreate(searchTerm);
                  closeDropdown();
                } else {
                  handleCreate();
                }
              }
            }}
            className={`flex-1 min-w-0 bg-transparent outline-none text-sm truncate ${
              inputDisplayValue ? "text-gray-800" : "text-gray-400"
            } ${disabled ? "cursor-not-allowed" : ""}`}
          />
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            onClick={toggleDropdown}
            className={`shrink-0 ${disabled ? "cursor-not-allowed" : "cursor-pointer"}`}
          >
            <FaChevronDown
              className={`w-3 h-3 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        {isOpen && createPortal(dropdownMenu, document.body)}
      </div>

      {error && (
        <BodyText
          as="span"
          className="text-[11px] font-medium text-red-500 px-0.5 mt-0.5"
        >
          {error}
        </BodyText>
      )}
    </div>
  );
};

export default InlineCreateSelect;
