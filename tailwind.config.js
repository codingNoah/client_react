/** @type {import('tailwindcss').Config} */
module.exports = {
    theme: {
        extend: {
            // You can extend your theme here if needed in the future
        },
    },
    // This is where you add the plugin
    plugins: [
        require('tailwind-scrollbar-hide')
    ],
};