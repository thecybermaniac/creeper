import { useState } from "react";
import { Button } from "@/components/ui/button";

export const usePagination = (items: any[], itemsPerPage: number = 5) => {
  const [page, setPage] = useState(1);

  const maxPage = Math.ceil(items.length / itemsPerPage);

  const paginatedItems = items.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage
  );

  return {
    page,
    maxPage,
    paginatedItems,
    nextPage: () => setPage((p) => Math.min(p + 1, maxPage)),
    prevPage: () => setPage((p) => Math.max(p - 1, 1)),
    setPage,
  };
};
