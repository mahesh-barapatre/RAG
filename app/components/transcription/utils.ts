export const getToken = async (): Promise<string> => {
  const response = await fetch("/api/authenticate", { cache: "no-store" });
  const result = await response.json();
  console.log("mahesh");
  console.log(result.key);
  console.log(result);
  return result;
};
