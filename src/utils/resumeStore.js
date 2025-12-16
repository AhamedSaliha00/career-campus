export const saveResume = (file) => {
  sessionStorage.setItem("resume", JSON.stringify(file));
};

export const getResume = () => {
  return JSON.parse(sessionStorage.getItem("resume"));
};
