//Always use this function to truncate the file.
export const truncatedFile = (fileToModify)=> {
    if(fileToModify.length > 20){
        let f = fileToModify.split('.');
        const s = f[0]?.substring(0, 20);
        const truncate  = `${s + "..." + f[1]}`;
        return truncate;
    }
    return fileToModify;
}

// To format date
export const transformDateToDDMMYY = (date) => {
    const options = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        weekday: 'long' 
    };
    return new Date(date).toLocaleDateString('en-US', options);
}


//To filterFile
export const filterFiles  = (event, filterString, dataToFilter) => {
    event?.preventDefault();
    if(filterString === '') return dataToFilter;
    return dataToFilter?.filter((f)=> f?.file_name.toLowerCase().includes(filterString?.toLowerCase()));
}