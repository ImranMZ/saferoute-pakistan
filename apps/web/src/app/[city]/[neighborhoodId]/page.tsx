import Map from "@/components/Map";
export default function Page({ params }: { params: { city: string; neighborhoodId: string } }) {
  return <main><h1>{params.city} / {params.neighborhoodId}</h1><Map city={params.city} neighborhoods={[]} onSelect={() => {}} /></main>;
}
