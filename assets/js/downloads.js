/*------------------------------------------
 Tool downloads: ask for an email, then send the file
 ------------------------------------------*/
$(document).ready(function () {

    var $modal = $('#download-modal'),
        $form = $('#download-form'),
        $message = $modal.find('.download-message'),
        $submit = $form.find('button[type="submit"]');

    function showMessage(text, isError) {
        $message.text(text).toggleClass('is-error', !!isError);
    }

    function openFor($button) {
        $form.find('[name="tool"]').val($button.data('tool'));
        $('#download-title').text($button.data('name'));
        showMessage('');
        $modal.modal('show');
    }

    $('[data-tool]').click(function () {
        openFor($(this));
    });

    $modal.on('shown.bs.modal', function () {
        $('#download-email').focus();
    });

    $form.submit(function (e) {
        e.preventDefault();
        var fileName = 'download',
            formData = new FormData($form[0]);
        // Browser autofill may fill the hidden anti-spam field, so never send it from the page.
        formData.delete('leave_blank');
        $submit.prop('disabled', true).text('Preparing...');
        showMessage('');

        fetch($form.attr('action'), { method: 'POST', body: formData })
            .then(function (response) {
                if (!response.ok) {
                    return response.json().then(function (data) {
                        throw { friendly: data.error };
                    });
                }
                var match = /filename="([^"]+)"/.exec(response.headers.get('Content-Disposition') || '');
                if (match) { fileName = match[1]; }
                return response.blob();
            })
            .then(function (blob) {
                var url = URL.createObjectURL(blob),
                    link = document.createElement('a');
                link.href = url;
                link.download = fileName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
                showMessage('Thank you! Your download has started.');
            })
            .catch(function (err) {
                showMessage((err && err.friendly) || 'Something went wrong. Please try again.', true);
            })
            .then(function () {
                $submit.prop('disabled', false).text('Download');
            });
    });

    // Links such as tools?get=cash-flow open that tool's form right away.
    var wanted = /[?&]get=([a-z-]+)/.exec(location.search);
    if (wanted) {
        var $button = $('[data-tool="' + wanted[1] + '"]');
        if ($button.length) { openFor($button); }
    }
});
