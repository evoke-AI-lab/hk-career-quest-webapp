// Public illustration files use the same origin on the portal and standalone site.
export const readingArtSrc=(id:string)=>(location.protocol==="file:"?"./":import.meta.env.BASE_URL)+"reading/"+id+".webp";
