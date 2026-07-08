import React, { useState, useEffect } from 'react';
import {
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Typography,
    Box
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HttpRequests from '../../utils/HttpRequests';
import URLS from '../../utils/constant';

const FAQSection = () => {
    const [expanded, setExpanded] = useState(false);
    const [faqData, setFAQData] = useState([]);
    const handleChange = (panel) => (_event, isExpanded) => {
        setExpanded(isExpanded ? panel : false);
    };

    useEffect(() => {
        handleFAQ();
    }, []);

    const handleFAQ = async () => {
        try {
            const request = new HttpRequests();
            const response = await request.get(URLS.getFAQ);
            if (response.status === 200) {
                setFAQData(response.data);
            }
        } catch (error) {
            console.log("Error fetching FAQs:", error);
        }
    }
    return (
        <Box sx={{
            px: { xs: 2, sm: 3, md: 4 },
            py: { xs: 2, sm: 3 },
            maxWidth: "100%",
            width: { xs: "100%", sm: "90%", md: "900px" },
            margin: "0 auto",
        }}>
            <Typography variant="h5" gutterBottom fontWeight="bold">
                Frequently asked questions
            </Typography>
            {faqData.map((faq, index) => (
                <Accordion
                    key={index}
                    expanded={expanded === index}
                    onChange={handleChange(index)}
                    sx={{ borderLeft: (theme) => `3px solid #0a475e`}}
                >
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ backgroundColor: '#ecefe5' }}>
                        <Typography>{faq.question}</Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ backgroundColor: '#fff' }}>
                        <Typography>{faq.answer}</Typography>
                    </AccordionDetails>
                </Accordion>
            ))}
        </Box>
    );
};

export default FAQSection;
