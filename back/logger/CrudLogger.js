const levels = {
    info: "INFO",
    warn: "WARN",
    error: "ERROR",
    debug: "DEBUG"
};

const logger = (level,message)=>{
    const timestamp = new Date().toISOString();
    console.log(`${timestamp} [${level}] : ${message}`);
}


module.exports={
    info: (msg)=>{logger(levels.info,msg)},
    warn: (msg)=>{logger(levels.warn,msg)},
    error: (msg)=>{logger(levels.error,msg)},
    debug: (msg)=>{logger(levels.debug,msg)}
};
