import type { ContentBlock } from "@/content/blocks";

export function ProseBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p
                key={index}
                className="mt-5 text-pretty text-[1.0625rem] leading-[1.75] text-muted first:mt-0"
              >
                {block.text}
              </p>
            );

          case "heading":
            return (
              <h2
                key={index}
                className="mt-12 text-[1.375rem] font-semibold leading-tight tracking-[-0.025em] first:mt-0"
              >
                {block.text}
              </h2>
            );

          case "list":
            return (
              <ul
                key={index}
                className="mt-5 space-y-2.5 border-l border-line pl-5"
              >
                {block.items.map((item) => (
                  <li
                    key={item}
                    className="text-[1.0625rem] leading-[1.7] text-muted"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            );

          case "quote":
            return (
              <blockquote
                key={index}
                className="mt-9 border-l-2 border-accent pl-5 font-serif text-[1.3rem] italic leading-[1.5] tracking-[-0.01em] text-ink"
              >
                {block.text}
              </blockquote>
            );

          case "table":
            return (
              <div
                key={index}
                className="mt-6 overflow-x-auto border border-line"
              >
                <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
                  <thead className="bg-surface">
                    <tr>
                      {block.columns.map((column) => (
                        <th
                          key={column}
                          className="border-b border-line px-4 py-3 font-mono text-[11px] font-normal text-muted"
                        >
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr
                        key={rowIndex}
                        className="border-b border-line last:border-b-0"
                      >
                        {row.map((cell, cellIndex) =>
                          cellIndex === 0 ? (
                            <td
                              key={cellIndex}
                              className="whitespace-nowrap px-4 py-3 align-top font-mono text-[12px] text-ink"
                            >
                              <code>{cell}</code>
                            </td>
                          ) : (
                            <td
                              key={cellIndex}
                              className="px-4 py-3 align-top leading-relaxed text-muted"
                            >
                              {cell}
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}
