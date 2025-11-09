/**
 * IP Restriction Middleware
 * Restricts access to admin routes based on IP whitelist
 */

// Get allowed IPs from environment variable (comma-separated)
// Example: ALLOWED_IPS=192.168.1.1,127.0.0.1,::1
const getAllowedIPs = () => {
    const allowedIPsEnv = process.env.ALLOWED_IPS || '127.0.0.1,::1,localhost';
    return allowedIPsEnv.split(',').map(ip => ip.trim());
};

// Get client IP address from request
const getClientIP = (req) => {
    // Check various headers for IP (in case of proxies/load balancers)
    return req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
           req.headers['x-real-ip'] ||
           req.connection.remoteAddress ||
           req.socket.remoteAddress ||
           (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
           '127.0.0.1';
};

// Normalize IP addresses for comparison
const normalizeIP = (ip) => {
    if (ip === '::1' || ip === '::ffff:127.0.0.1') {
        return '127.0.0.1'; // IPv6 localhost -> IPv4 localhost
    }
    // Remove IPv6 prefix if present
    if (ip.startsWith('::ffff:')) {
        return ip.substring(7);
    }
    return ip;
};

// IP restriction middleware
exports.restrictIP = (req, res, next) => {
    const allowedIPs = getAllowedIPs();
    const clientIP = getClientIP(req);
    const normalizedClientIP = normalizeIP(clientIP);
    
    // Check if wildcard is specified (allow all)
    if (allowedIPs.includes('*')) {
        console.log(`IP restriction: Access granted for IP ${clientIP} (wildcard enabled)`);
        return next();
    }
    
    // Check if IP is allowed
    const isAllowed = allowedIPs.some(allowedIP => {
        const normalizedAllowed = normalizeIP(allowedIP);
        // Direct match
        if (normalizedAllowed === normalizedClientIP) {
            return true;
        }
        // localhost matches both IPv4 and IPv6 localhost
        if (normalizedAllowed === 'localhost' && 
            (normalizedClientIP === '127.0.0.1' || normalizedClientIP === '::1')) {
            return true;
        }
        return false;
    });
    
    if (!isAllowed) {
        // In development mode, always allow localhost access even if not explicitly in list
        const isDevelopment = process.env.NODE_ENV !== 'production';
        if (isDevelopment && (normalizedClientIP === '127.0.0.1' || clientIP === '::1')) {
            console.log(`IP restriction: Access granted for IP ${clientIP} (development mode - localhost)`);
            return next();
        }
        
        console.warn(`IP restriction: Access denied for IP ${clientIP} (normalized: ${normalizedClientIP})`);
        console.warn(`Allowed IPs: ${allowedIPs.join(', ')}`);
        console.warn(`Environment: ${process.env.NODE_ENV || 'development'}`);
        return res.status(403).json({ 
            message: 'Access denied: Your IP address is not authorized to access this resource.',
            error: 'IP_RESTRICTED',
            details: `Your IP: ${clientIP}. Allowed IPs: ${allowedIPs.join(', ')}. Please contact the system administrator.`
        });
    }
    
    console.log(`IP restriction: Access granted for IP ${clientIP}`);
    next();
};

// Optional: Log all admin access attempts
exports.logAdminAccess = (req, res, next) => {
    const clientIP = getClientIP(req);
    console.log(`Admin access attempt from IP: ${clientIP} at ${new Date().toISOString()}`);
    next();
};

