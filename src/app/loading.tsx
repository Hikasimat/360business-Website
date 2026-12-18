export default function Loading() {
  return (
    <div className="min-h-screen bg-[#FCF4DA] flex flex-col">
      <div className="h-16 bg-[#E52222] border-b border-[#B81616]" />
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8 animate-pulse">
        <div className="space-y-3 border-b border-[#CEB36B] pb-6">
          <div className="h-3 w-48 bg-[#E6D5A7]" />
          <div className="h-10 w-96 max-w-full bg-[#E6D5A7]" />
          <div className="h-4 w-2/3 bg-[#EDE0BA]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-72 bg-[#EDE0BA] border border-[#CEB36B]" />
          <div className="lg:col-span-5 space-y-4">
            <div className="h-6 w-3/4 bg-[#E6D5A7]" />
            <div className="h-4 w-full bg-[#EDE0BA]" />
            <div className="h-4 w-5/6 bg-[#EDE0BA]" />
          </div>
        </div>
      </main>
    </div>
  );
}
