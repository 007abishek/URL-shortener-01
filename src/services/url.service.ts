export const createShortUrl=async(db:any,longUrl:string)=>{
  const {nanoid}=await import("nanoid");

  const shortId=nanoid(6);

  await db.urls.insert({
      shortId,
      longUrl,
      clicks:0,
      createdAt:new Date().toISOString()

  });

  return shortId;
};

export const getLongUrl=async(db:any,shortId:string)=>{
  const doc=await db.urls.findOne(shortId).exec();

  if(!doc) return null;
  await doc.incrementalPatch({
    clicks:doc.clicks+1
  });

  return doc.longUrl;
}
