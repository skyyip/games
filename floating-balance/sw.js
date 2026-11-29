// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4ab88ddb2028.js');self.addEventListener('install',()=>self.skipWaiting());